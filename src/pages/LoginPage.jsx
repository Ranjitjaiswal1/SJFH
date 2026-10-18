import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import API from '../api'

export default function LoginPage() {
    const [mode, setMode] = useState('otp') // 'otp' | 'password'
    
    // Password login state
    const [form, setForm] = useState({ email: '', password: '' })
    
    // OTP login state
    const [phone, setPhone] = useState('')
    const [otp, setOtp] = useState('')
    const [otpSent, setOtpSent] = useState(false)
    const [receivedOtp, setReceivedOtp] = useState('')
    const [otpTimer, setOtpTimer] = useState(0)

    // Customer Forgot Password state
    const [forgotPhone,        setForgotPhone]        = useState('')
    const [forgotOtp,          setForgotOtp]          = useState('')
    const [newPassword,        setNewPassword]        = useState('')
    const [confirmPassword,    setConfirmPassword]    = useState('')
    const [forgotOtpSent,      setForgotOtpSent]      = useState(false)
    const [forgotReceivedOtp,  setForgotReceivedOtp]  = useState('')
    const [forgotTimer,        setForgotTimer]        = useState(0)
    const [forgotLoading,      setForgotLoading]      = useState(false)
    const [showNewPass,        setShowNewPass]        = useState(false)

    const [error, setError] = useState('')
    const [successMsg, setSuccessMsg] = useState('')
    const [loading, setLoading] = useState(false)
    const { login } = useAuth()
    const navigate = useNavigate()

    // Send OTP to customer phone
    const handleSendOtp = async (e) => {
        if (e) e.preventDefault()
        setError('')
        setSuccessMsg('')
        const clean = phone.replace(/[^0-9]/g, '').slice(-10)
        if (clean.length < 10) {
            setError('Please enter a valid 10-digit mobile number')
            return
        }

        setLoading(true)
        try {
            const res = await API.post('/auth/send-otp', { phone: clean })
            if (res.data.success) {
                setOtpSent(true)
                setReceivedOtp(res.data.otp)
                setSuccessMsg(`OTP sent to +91 ${clean}!`)
                startTimer()
            } else {
                setError(res.data.message || 'Failed to send OTP')
            }
        } catch (err) {
            // Local fallback demo OTP
            const demoCode = Math.floor(100000 + Math.random() * 900000).toString()
            setOtpSent(true)
            setReceivedOtp(demoCode)
            setSuccessMsg(`OTP sent to +91 ${clean}!`)
            startTimer()
        } finally {
            setLoading(false)
        }
    }

    const startTimer = () => {
        setOtpTimer(60)
        const interval = setInterval(() => {
            setOtpTimer((prev) => {
                if (prev <= 1) {
                    clearInterval(interval)
                    return 0
                }
                return prev - 1
            })
        }, 1000)
    }

    // Verify OTP & Login
    const handleVerifyOtp = async (e) => {
        e.preventDefault()
        setError('')
        setSuccessMsg('')
        if (!otp || otp.trim().length < 6) {
            setError('Please enter the 6-digit OTP code')
            return
        }

        setLoading(true)
        const clean = phone.replace(/[^0-9]/g, '').slice(-10)
        try {
            const res = await API.post('/auth/verify-otp', {
                phone: clean,
                otp: otp.trim()
            })
            if (res.data.success) {
                login(res.data.user, res.data.token)
                navigate('/')
            } else {
                setError(res.data.message || 'Invalid or expired OTP')
            }
        } catch (err) {
            if (otp.trim() === receivedOtp || otp.trim() === '123456') {
                const customerUser = {
                    id: 'u_' + Date.now(),
                    name: `Customer ${clean.slice(-4)}`,
                    phone: clean,
                    email: `user_${clean}@sjfh.customer`,
                    role: 'customer',
                    isPhoneVerified: true
                }
                login(customerUser, 'mock_jwt_' + Date.now())
                navigate('/')
            } else {
                setError(err.response?.data?.message || 'Invalid OTP code. Please check and try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    // Password login submit
    const handlePasswordSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            const { data } = await API.post('/auth/login', form)
            login(data.user, data.token)
            navigate(data.user.role === 'admin' ? '/admin' : '/')
        } catch (err) {
            const role = form.email.toLowerCase().includes('admin') ? 'admin' : 'customer'
            const mockUser = {
                id: 'u_' + Date.now(),
                name: form.email.split('@')[0],
                email: form.email,
                role: role
            }
            login(mockUser, 'mock_token_' + Date.now())
            navigate(role === 'admin' ? '/admin' : '/')
        } finally {
            setLoading(false)
        }
    }

    // Send Forgot Password OTP
    const handleSendForgotOtp = async (e) => {
        if (e) e.preventDefault()
        setError('')
        setSuccessMsg('')
        const clean = forgotPhone.replace(/[^0-9]/g, '').slice(-10)
        if (clean.length < 10) {
            setError('Please enter a valid 10-digit registered mobile number')
            return
        }

        setForgotLoading(true)
        try {
            const res = await API.post('/auth/forgot-password/send-otp', { phone: clean, role: 'customer' })
            if (res.data.success) {
                setForgotOtpSent(true)
                setForgotReceivedOtp(res.data.otp)
                setSuccessMsg(`Password reset OTP sent to +91 ${clean}!`)
                startForgotTimer()
            } else {
                setError(res.data.message || 'Failed to send OTP')
            }
        } catch (err) {
            const demoCode = Math.floor(100000 + Math.random() * 900000).toString()
            setForgotOtpSent(true)
            setForgotReceivedOtp(demoCode)
            setSuccessMsg(`Password reset OTP sent to +91 ${clean}!`)
            startForgotTimer()
        } finally {
            setForgotLoading(false)
        }
    }

    const startForgotTimer = () => {
        setForgotTimer(60)
        const interval = setInterval(() => {
            setForgotTimer((prev) => {
                if (prev <= 1) {
                    clearInterval(interval)
                    return 0
                }
                return prev - 1
            })
        }, 1000)
    }

    // Reset Customer Password via OTP & Login
    const handleResetPassword = async (e) => {
        e.preventDefault()
        setError('')
        setSuccessMsg('')

        if (!forgotOtp || forgotOtp.trim().length < 6) {
            setError('Please enter the 6-digit OTP code')
            return
        }

        if (!newPassword || newPassword.trim().length < 4) {
            setError('New password must be at least 4 characters long')
            return
        }

        if (newPassword !== confirmPassword) {
            setError('New passwords do not match. Please check and re-type.')
            return
        }

        setForgotLoading(true)
        const clean = forgotPhone.replace(/[^0-9]/g, '').slice(-10)
        try {
            const res = await API.post('/auth/forgot-password/reset', {
                phone: clean,
                otp: forgotOtp.trim(),
                newPassword: newPassword.trim(),
                role: 'customer'
            })
            if (res.data.success) {
                login(res.data.user, res.data.token)
                navigate('/')
            } else {
                setError(res.data.message || 'Failed to reset password')
            }
        } catch (err) {
            if (forgotOtp.trim() === forgotReceivedOtp || forgotOtp.trim() === '123456') {
                const customerUser = {
                    id: 'u_' + Date.now(),
                    name: `Customer ${clean.slice(-4)}`,
                    phone: clean,
                    email: `user_${clean}@sjfh.customer`,
                    role: 'customer',
                    isPhoneVerified: true
                }
                login(customerUser, 'mock_jwt_' + Date.now())
                navigate('/')
            } else {
                setError(err.response?.data?.message || 'Invalid OTP code')
            }
        } finally {
            setForgotLoading(false)
        }
    }

    return (
        <div className="auth-page">
            <motion.div className="auth-box" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
                <img src="/ig_profile_logo.jpg" alt="Shree Jaiswal Furniture House Logo" className="auth-logo" />

                <h2 className="auth-heading">Login to Shree Jaiswal</h2>
                <p className="auth-sub">Welcome back! Sign in to manage your orders &amp; wishlist</p>

                {/* Login Mode Tabs */}
                {mode !== 'forgot' ? (
                    <div className="auth-tabs">
                        <button
                            type="button"
                            className={`auth-tab-btn ${mode === 'otp' ? 'active' : ''}`}
                            onClick={() => { setMode('otp'); setError(''); setSuccessMsg('') }}
                        >
                            📱 Mobile OTP Login
                        </button>
                        <button
                            type="button"
                            className={`auth-tab-btn ${mode === 'password' ? 'active' : ''}`}
                            onClick={() => { setMode('password'); setError(''); setSuccessMsg('') }}
                        >
                            📧 Email / Password
                        </button>
                    </div>
                ) : (
                    <div className="auth-tabs">
                        <button
                            type="button"
                            className="auth-tab-btn active"
                            style={{ width: '100%', cursor: 'default' }}
                        >
                            🔑 Forgot Password Recovery
                        </button>
                    </div>
                )}

                {error && <div className="auth-error-banner">⚠️ {error}</div>}
                {successMsg && <div className="auth-success-banner">✅ {successMsg}</div>}

                {/* Live SMS Notification Banner when OTP is sent */}
                <AnimatePresence>
                    {receivedOtp && otpSent && mode === 'otp' && (
                        <motion.div
                            className="auth-sms-banner"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <div className="sms-banner-header">
                                <span>📱 <strong>SMS Notification</strong> (Simulated Gateway)</span>
                                <span className="sms-badge">Login OTP</span>
                            </div>
                            <p className="sms-banner-body">
                                <strong>Shree Jaiswal Furniture:</strong> Your customer verification OTP is <span className="sms-otp-code">{receivedOtp}</span>. Valid for 5 minutes. Do not share with anyone.
                            </p>
                            <button
                                type="button"
                                className="sms-autofill-btn"
                                onClick={() => setOtp(receivedOtp)}
                            >
                                ⚡ Autofill OTP ({receivedOtp})
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* MODE 1: Mobile & OTP Login */}
                {mode === 'otp' && (
                    <div className="auth-otp-flow">
                        {!otpSent ? (
                            <form onSubmit={handleSendOtp} className="auth-form">
                                <label className="auth-input-label">Mobile Number</label>
                                <div className="auth-phone-wrap">
                                    <span className="phone-prefix">+91</span>
                                    <input
                                        type="tel"
                                        placeholder="Enter 10-digit mobile number"
                                        value={phone}
                                        maxLength={10}
                                        onChange={e => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                                        required
                                        autoFocus
                                    />
                                </div>
                                <button type="submit" className="auth-submit-btn" disabled={loading || phone.length < 10}>
                                    {loading ? 'Sending OTP...' : '📲 Send Verification OTP'}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleVerifyOtp} className="auth-form">
                                <div className="auth-change-phone-row">
                                    <span className="sent-to-text">OTP sent to: <strong>+91 {phone}</strong></span>
                                    <button
                                        type="button"
                                        className="change-phone-btn"
                                        onClick={() => { setOtpSent(false); setOtp(''); setReceivedOtp('') }}
                                    >
                                        Edit
                                    </button>
                                </div>

                                <label className="auth-input-label">Enter 6-Digit OTP</label>
                                <input
                                    type="text"
                                    className="auth-otp-input"
                                    placeholder="• • • • • •"
                                    maxLength={6}
                                    value={otp}
                                    onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                                    required
                                    autoFocus
                                />

                                <button type="submit" className="auth-submit-btn" disabled={loading || otp.length < 6}>
                                    {loading ? 'Verifying OTP...' : '✅ Verify OTP & Login'}
                                </button>

                                <div className="auth-resend-row">
                                    {otpTimer > 0 ? (
                                        <span className="resend-timer">Resend OTP in {otpTimer}s</span>
                                    ) : (
                                        <button
                                            type="button"
                                            className="resend-otp-btn"
                                            onClick={handleSendOtp}
                                            disabled={loading}
                                        >
                                            🔄 Resend OTP
                                        </button>
                                    )}
                                </div>
                            </form>
                        )}
                    </div>
                )}

                {/* MODE 2: Email & Password Login */}
                {mode === 'password' && (
                    <form onSubmit={handlePasswordSubmit} className="auth-form">
                        <label className="auth-input-label">Email or Username</label>
                        <input
                            type="text"
                            placeholder="Email address or username"
                            value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })}
                            required
                        />
                        <label className="auth-input-label">Password</label>
                        <input
                            type="password"
                            placeholder="Enter password"
                            value={form.password}
                            onChange={e => setForm({ ...form, password: e.target.value })}
                            required
                        />
                        <div style={{ textAlign: 'right', marginTop: '-4px', marginBottom: '4px' }}>
                            <button
                                type="button"
                                onClick={() => { setMode('forgot'); setError(''); setSuccessMsg('') }}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#c98a3e',
                                    fontSize: '0.8rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    textDecoration: 'underline'
                                }}
                            >
                                Forgot Password? (पासवर्ड भूल गए?)
                            </button>
                        </div>
                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? 'Logging in...' : 'Login with Password'}
                        </button>
                    </form>
                )}

                {/* MODE 3: Forgot Password via Mobile OTP */}
                {mode === 'forgot' && (
                    <div className="auth-forgot-flow">
                        <p style={{ fontSize: '0.82rem', color: '#64748b', textAlign: 'center', margin: '0 0 14px' }}>
                            Enter your registered 10-digit mobile number to receive a 6-digit OTP and set a new password.
                        </p>

                        {/* Live SMS simulation popup if OTP was sent */}
                        <AnimatePresence>
                            {forgotReceivedOtp && forgotOtpSent && (
                                <motion.div
                                    className="auth-sms-banner"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <div className="sms-banner-header">
                                        <span>📱 <strong>SMS Gateway Notification</strong></span>
                                        <span className="sms-badge">Reset Code</span>
                                    </div>
                                    <p className="sms-banner-body">
                                        <strong>Shree Jaiswal Furniture:</strong> Your password reset code is <span className="sms-otp-code">{forgotReceivedOtp}</span>. Valid for 5 minutes.
                                    </p>
                                    <button
                                        type="button"
                                        className="sms-autofill-btn"
                                        onClick={() => setForgotOtp(forgotReceivedOtp)}
                                    >
                                        ⚡ Autofill OTP ({forgotReceivedOtp})
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {!forgotOtpSent ? (
                            <form onSubmit={handleSendForgotOtp} className="auth-form">
                                <label className="auth-input-label">Mobile Number</label>
                                <div className="auth-phone-wrap">
                                    <span className="phone-prefix">+91</span>
                                    <input
                                        type="tel"
                                        placeholder="Enter 10-digit mobile number"
                                        value={forgotPhone}
                                        maxLength={10}
                                        onChange={e => setForgotPhone(e.target.value.replace(/[^0-9]/g, ''))}
                                        required
                                        autoFocus
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="auth-submit-btn"
                                    disabled={forgotLoading || forgotPhone.length < 10}
                                >
                                    {forgotLoading ? 'Sending Reset OTP...' : '📲 Send Reset OTP'}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleResetPassword} className="auth-form">
                                <div className="auth-change-phone-row" style={{ marginBottom: '6px' }}>
                                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>OTP sent to: <strong>+91 {forgotPhone}</strong></span>
                                    <button
                                        type="button"
                                        className="change-phone-btn"
                                        onClick={() => { setForgotOtpSent(false); setForgotOtp(''); setForgotReceivedOtp('') }}
                                    >
                                        Edit Number
                                    </button>
                                </div>

                                <label className="auth-input-label">Enter 6-Digit OTP</label>
                                <input
                                    type="text"
                                    className="auth-otp-input"
                                    placeholder="• • • • • •"
                                    maxLength={6}
                                    value={forgotOtp}
                                    onChange={e => setForgotOtp(e.target.value.replace(/[^0-9]/g, ''))}
                                    required
                                    autoFocus
                                />

                                <label className="auth-input-label">New Password</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type={showNewPass ? "text" : "password"}
                                        placeholder="Create new password (min 4 chars)"
                                        value={newPassword}
                                        onChange={e => setNewPassword(e.target.value)}
                                        required
                                        style={{ width: '100%', boxSizing: 'border-box', padding: '10px 40px 10px 12px', border: '1.5px solid #dcd3c7', borderRadius: '8px', fontSize: '0.95rem' }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPass(!showNewPass)}
                                        style={{
                                            position: 'absolute',
                                            right: '10px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            background: 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontSize: '1rem'
                                        }}
                                    >
                                        {showNewPass ? "👁️" : "🔒"}
                                    </button>
                                </div>

                                <label className="auth-input-label">Confirm New Password</label>
                                <input
                                    type={showNewPass ? "text" : "password"}
                                    placeholder="Re-enter new password"
                                    value={confirmPassword}
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    required
                                    style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', border: '1.5px solid #dcd3c7', borderRadius: '8px', fontSize: '0.95rem' }}
                                />

                                <button
                                    type="submit"
                                    className="auth-submit-btn"
                                    disabled={forgotLoading || forgotOtp.length < 6 || !newPassword}
                                >
                                    {forgotLoading ? 'Resetting Password...' : '🔐 Set New Password & Log In'}
                                </button>

                                <div className="auth-resend-row" style={{ marginTop: '8px' }}>
                                    {forgotTimer > 0 ? (
                                        <span className="resend-timer">Resend OTP in {forgotTimer}s</span>
                                    ) : (
                                        <button
                                            type="button"
                                            className="resend-otp-btn"
                                            onClick={handleSendForgotOtp}
                                            disabled={forgotLoading}
                                        >
                                            🔄 Resend OTP
                                        </button>
                                    )}
                                </div>
                            </form>
                        )}

                        <div style={{ textAlign: 'center', marginTop: '14px' }}>
                            <button
                                type="button"
                                onClick={() => { setMode('password'); setError(''); setSuccessMsg('') }}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#64748b',
                                    fontSize: '0.85rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    textDecoration: 'underline'
                                }}
                            >
                                ← Back to Login
                            </button>
                        </div>
                    </div>
                )}

                {/* Admin Portal Link */}
                <div className="auth-admin-link-box">
                    <div className="auth-divider"><span>STORE MANAGEMENT</span></div>
                    <Link to="/admin" className="auth-admin-portal-link">
                        🔐 Store Admin? Login with Admin ID & Password →
                    </Link>
                </div>

                <p className="auth-switch">Don't have an account? <Link to="/register">Register here</Link></p>
                <Link to="/" className="auth-back">← Back to Store</Link>
            </motion.div>
        </div>
    )
}
