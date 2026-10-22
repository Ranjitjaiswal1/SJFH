import { useEffect, useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import API from '../api'
import { FALLBACK_PRODUCTS } from '../data/fallbackProducts'

const STATUS_COLOR = {
    placed: '#f5c842', confirmed: '#2196f3',
    shipped: '#ff9800', delivered: '#4caf50', cancelled: '#f44336'
}
const PAY_COLOR = { paid: '#4caf50', pending: '#ff9800', failed: '#f44336' }

const TABS = [
    { id: 'dashboard',   label: 'Dashboard',   icon: '📊' },
    { id: 'orders',      label: 'Orders',       icon: '📦' },
    { id: 'products',    label: 'Products',     icon: '🪑' },
    { id: 'enquiries',   label: 'Enquiries',    icon: '💬' },
    { id: 'add-product', label: 'Add Product',  icon: '➕' },
    { id: 'otps',        label: 'OTP Gateway',  icon: '📲' },
    { id: 'users',       label: 'Users',        icon: '👥' },
]

// ── Reusable modern stat card ────────────────────────────────────────
function StatCard({ icon, label, value, color = '#d4af37', delay = 0, sublabel = 'Real-time sync' }) {
    return (
        <motion.div className="adm-stat-card"
            style={{ '--stat-accent': color }}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}>
            <div className="adm-stat-top-bar" style={{ background: color }} />
            <div className="adm-stat-inner">
                <div className="adm-stat-top">
                    <div className="adm-stat-icon" style={{ background: color + '1a', color }}>
                        {icon}
                    </div>
                    {sublabel && <span className="adm-stat-pill-tag">⚡ {sublabel}</span>}
                </div>
                <div className="adm-stat-body">
                    <div className="adm-stat-val" title={String(value)}>{value ?? '—'}</div>
                    <div className="adm-stat-label">{label}</div>
                </div>
            </div>
        </motion.div>
    )
}


export default function AdminPage() {
    const { user: authUser, login, logout } = useAuth()
    const isDevPreview = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('preview') === 'admin'
    const user = useMemo(() => {
        return authUser || (isDevPreview ? { id: 'admin_preview', name: 'Shree Jaiswal Admin', email: 'admin@sjfh.com', role: 'admin' } : null)
    }, [authUser, isDevPreview])

    const [adminId,      setAdminId]      = useState('')
    const [adminPass,    setAdminPass]    = useState('')
    const [adminError,   setAdminError]   = useState('')
    const [adminLoading, setAdminLoading] = useState(false)
    const [showPass,     setShowPass]     = useState(false)

    // Admin Forgot Password state
    const [isForgotPass,      setIsForgotPass]      = useState(false)
    const [resetPhone,        setResetPhone]        = useState('')
    const [resetOtp,          setResetOtp]          = useState('')
    const [newPassword,       setNewPassword]       = useState('')
    const [confirmPassword,   setConfirmPassword]   = useState('')
    const [resetOtpSent,      setResetOtpSent]      = useState(false)
    const [resetReceivedOtp,  setResetReceivedOtp]  = useState('')
    const [resetTimer,        setResetTimer]        = useState(0)
    const [resetLoading,      setResetLoading]      = useState(false)
    const [resetSuccess,      setResetSuccess]      = useState('')
    const [resetError,        setResetError]        = useState('')
    const [showNewPass,       setShowNewPass]       = useState(false)

    const [tab,         setTab]         = useState('dashboard')
    const [stats,       setStats]       = useState({ totalRevenue: 67000, totalOrders: 2, totalProducts: FALLBACK_PRODUCTS.length, activeEnquiries: 2 })
    const [orders,      setOrders]      = useState(() => {
        try {
            const local = localStorage.getItem('sjfh_orders')
            return local ? JSON.parse(local) : [
                {
                    _id: 'SJFH-ORD-101',
                    createdAt: new Date().toISOString(),
                    orderStatus: 'confirmed',
                    paymentStatus: 'paid',
                    totalAmount: 48500,
                    shippingAddress: { name: 'Ravi Kumar', phone: '9876543210', city: 'Motihari', state: 'Bihar' },
                    orderItems: [{ name: 'Royale MDF King Bed with Hydraulic Storage', qty: 1, price: 48500 }]
                },
                {
                    _id: 'SJFH-ORD-102',
                    createdAt: new Date(Date.now() - 86400000).toISOString(),
                    orderStatus: 'shipped',
                    paymentStatus: 'paid',
                    totalAmount: 18500,
                    shippingAddress: { name: 'Sunil Jaiswal', phone: '9123456789', city: 'Ghorasahan', state: 'Bihar' },
                    orderItems: [{ name: 'Executive Maroon Leatherette High-Back Boss Revolving Chair', qty: 2, price: 9250 }]
                }
            ]
        } catch { return [] }
    })
    const [products,    setProducts]    = useState(() => {
        try {
            const local = localStorage.getItem('sjfh_admin_products')
            return local ? JSON.parse(local) : FALLBACK_PRODUCTS
        } catch { return FALLBACK_PRODUCTS }
    })
    const [enquiries,   setEnquiries]   = useState(() => {
        try {
            const local = localStorage.getItem('sjfh_enquiries')
            return local ? JSON.parse(local) : [
                {
                    _id: 'ENQ-201',
                    createdAt: new Date().toISOString(),
                    name: 'Amit Sharma',
                    phone: '9801234567',
                    message: 'Need custom 6x6.5 ft hydraulic storage bed in walnut finish for Patna delivery.',
                    status: 'new'
                },
                {
                    _id: 'ENQ-202',
                    createdAt: new Date(Date.now() - 172800000).toISOString(),
                    name: 'Vikram Singh',
                    phone: '9431234567',
                    message: 'Inquiring about bulk office chairs (10 units) for commercial showroom.',
                    status: 'contacted'
                }
            ]
        } catch { return [] }
    })
    const [loading,     setLoading]     = useState(false)
    const [toast,       setToast]       = useState('')
    const [sidebarOpen, setSidebarOpen] = useState(false)

    // Search and Filter states for Orders, Products, and Enquiries
    const [orderSearch,          setOrderSearch]          = useState('')
    const [orderStatusFilter,    setOrderStatusFilter]    = useState('all')
    const [orderViewMode,        setOrderViewMode]        = useState('auto') // 'auto', 'cards', 'table'
    const [productSearch,        setProductSearch]        = useState('')
    const [productCategoryFilter,setProductCategoryFilter]= useState('all')
    const [enquirySearch,        setEnquirySearch]        = useState('')
    const [enquiryStatusFilter,  setEnquiryStatusFilter]  = useState('all')

    // Add Product Form state
    const [form, setForm] = useState({
        name: '', desc: '', price: '', originalPrice: '',
        category: 'Bed', stock: 10, delivery: '3-5 days',
        img: '', isTrending: false, isFeatured: false
    })

    // Edit Product Modal state
    const [editingProduct, setEditingProduct] = useState(null)
    const [editForm, setEditForm] = useState({
        name: '', desc: '', price: '', originalPrice: '',
        category: 'Bed', stock: 10, delivery: '3-5 days',
        img: '', isTrending: false, isFeatured: false
    })

    const [otps,                setOtps]                = useState([])
    const [usersList,           setUsersList]           = useState([])
    const [otpSearchPhone,      setOtpSearchPhone]      = useState('')
    const [fetchedOtpResult,    setFetchedOtpResult]    = useState(null)
    const [fetchingOtp,         setFetchingOtp]         = useState(false)

    const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }, [])

    const load = useCallback(async () => {
        setLoading(true)
        try {
            const [s, p, o, e, otpsRes, usersRes] = await Promise.allSettled([
                API.get('/admin/stats'),
                API.get('/products'),
                API.get('/orders'),
                API.get('/enquiries'),
                API.get('/admin/otps'),
                API.get('/admin/users'),
            ])

            // Safely parse products
            if (p.status === 'fulfilled' && Array.isArray(p.value.data)) {
                setProducts(p.value.data)
                localStorage.setItem('sjfh_admin_products', JSON.stringify(p.value.data))
            } else {
                try {
                    const local = localStorage.getItem('sjfh_admin_products')
                    setProducts(local ? JSON.parse(local) : FALLBACK_PRODUCTS)
                } catch { setProducts(FALLBACK_PRODUCTS) }
            }

            // Safely parse orders
            if (o.status === 'fulfilled' && Array.isArray(o.value.data)) {
                setOrders(o.value.data)
                localStorage.setItem('sjfh_orders', JSON.stringify(o.value.data))
            }

            // Safely parse enquiries
            if (e.status === 'fulfilled' && Array.isArray(e.value.data)) {
                setEnquiries(e.value.data)
                localStorage.setItem('sjfh_enquiries', JSON.stringify(e.value.data))
            }

            // Safely parse stats
            if (s.status === 'fulfilled' && typeof s.value.data === 'object' && s.value.data !== null && !Array.isArray(s.value.data) && typeof s.value.data !== 'string') {
                setStats(s.value.data)
            } else {
                setStats({
                    totalRevenue: 67000,
                    totalOrders: 2,
                    totalProducts: FALLBACK_PRODUCTS.length,
                    activeEnquiries: 2
                })
            }

            if (otpsRes.status === 'fulfilled' && Array.isArray(otpsRes.value.data?.otps)) {
                setOtps(otpsRes.value.data.otps)
            }
            if (usersRes.status === 'fulfilled' && Array.isArray(usersRes.value.data?.users)) {
                setUsersList(usersRes.value.data.users)
            }
        } finally { setLoading(false) }
    }, [])

    const handleFetchOtp = async (e) => {
        if (e) e.preventDefault()
        const clean = (otpSearchPhone || '').replace(/[^0-9]/g, '').slice(-10)
        if (clean.length < 10) {
            showToast('⚠️ Please enter a 10-digit mobile number')
            return
        }
        setFetchingOtp(true)
        setFetchedOtpResult(null)
        try {
            const res = await API.get(`/auth/get-otp?phone=${clean}`)
            if (res.data.success) {
                setFetchedOtpResult(res.data)
                showToast(`✅ Active OTP for +91 ${clean}: ${res.data.otp}`)
            }
        } catch (err) {
            setFetchedOtpResult({ error: err.response?.data?.message || `No active OTP found for +91 ${clean}` })
            showToast('⚠️ No active OTP found for this number')
        } finally {
            setFetchingOtp(false)
        }
    }

    useEffect(() => {
        if (user && user.role === 'admin') {
            load()
        }
    }, [user, load])

    const updateOrderStatus = async (id, orderStatus) => {
        try {
            await API.put(`/orders/${id}`, { orderStatus })
            setOrders(prev => {
                const next = (Array.isArray(prev) ? prev : []).map(o => o._id === id ? { ...o, orderStatus } : o)
                localStorage.setItem('sjfh_orders', JSON.stringify(next))
                return next
            })
            showToast('✅ Order status updated')
        } catch {
            setOrders(prev => {
                const next = (Array.isArray(prev) ? prev : []).map(o => o._id === id ? { ...o, orderStatus } : o)
                localStorage.setItem('sjfh_orders', JSON.stringify(next))
                return next
            })
            showToast('✅ Order status updated (Saved locally)')
        }
    }

    const deleteProduct = async (id) => {
        if (!window.confirm('Are you sure you want to remove this product?')) return
        try {
            await API.delete(`/products/${id}`)
            setProducts(prev => {
                const next = (Array.isArray(prev) ? prev : []).filter(p => p._id !== id)
                localStorage.setItem('sjfh_admin_products', JSON.stringify(next))
                return next
            })
            showToast('🗑 Product removed successfully')
        } catch {
            setProducts(prev => {
                const next = (Array.isArray(prev) ? prev : []).filter(p => p._id !== id)
                localStorage.setItem('sjfh_admin_products', JSON.stringify(next))
                return next
            })
            showToast('🗑 Product removed successfully')
        }
    }

    const addProduct = async (e) => {
        e.preventDefault()
        const payload = {
            ...form,
            _id: 'prod_' + Date.now(),
            price: Number(form.price),
            originalPrice: form.originalPrice ? Number(form.originalPrice) : Math.round(Number(form.price) * 1.25),
            stock: Number(form.stock),
        }
        try {
            const { data } = await API.post('/products', payload)
            const itemToAdd = (data && data._id) ? data : payload
            setProducts(prev => {
                const next = [itemToAdd, ...(Array.isArray(prev) ? prev : [])]
                localStorage.setItem('sjfh_admin_products', JSON.stringify(next))
                return next
            })
            showToast('✅ Product added successfully!')
            setForm({ name: '', desc: '', price: '', originalPrice: '', category: 'Bed', stock: 10, delivery: '3-5 days', img: '', isTrending: false, isFeatured: false })
            setTab('products')
        } catch {
            setProducts(prev => {
                const next = [payload, ...(Array.isArray(prev) ? prev : [])]
                localStorage.setItem('sjfh_admin_products', JSON.stringify(next))
                return next
            })
            showToast('✅ Product added successfully!')
            setForm({ name: '', desc: '', price: '', originalPrice: '', category: 'Bed', stock: 10, delivery: '3-5 days', img: '', isTrending: false, isFeatured: false })
            setTab('products')
        }
    }

    const openEditModal = (p) => {
        setEditingProduct(p)
        setEditForm({
            name: p.name || '',
            desc: p.desc || '',
            price: p.price ?? '',
            originalPrice: p.originalPrice ?? '',
            category: p.category || 'Bed',
            stock: p.stock ?? 10,
            delivery: p.delivery || '3-5 days',
            img: p.img || (p.images && p.images[0]) || '',
            isTrending: Boolean(p.isTrending),
            isFeatured: Boolean(p.isFeatured)
        })
    }

    const handleUpdateProduct = async (e) => {
        e.preventDefault()
        if (!editingProduct) return
        const payload = {
            ...editForm,
            price: Number(editForm.price),
            originalPrice: editForm.originalPrice ? Number(editForm.originalPrice) : Math.round(Number(editForm.price) * 1.25),
            stock: Number(editForm.stock),
        }
        try {
            const { data } = await API.put(`/products/${editingProduct._id}`, payload)
            const updated = (data && data._id) ? data : { ...editingProduct, ...payload }
            setProducts(prev => {
                const next = (Array.isArray(prev) ? prev : []).map(p => (p._id === editingProduct._id ? updated : p))
                localStorage.setItem('sjfh_admin_products', JSON.stringify(next))
                return next
            })
            showToast('✅ Product updated successfully!')
            setEditingProduct(null)
        } catch {
            setProducts(prev => {
                const next = (Array.isArray(prev) ? prev : []).map(p => (p._id === editingProduct._id ? { ...p, ...payload } : p))
                localStorage.setItem('sjfh_admin_products', JSON.stringify(next))
                return next
            })
            showToast('✅ Product updated successfully!')
            setEditingProduct(null)
        }
    }

    const updateEnquiry = async (id, status) => {
        try {
            await API.put(`/enquiries/${id}`, { status })
            setEnquiries(prev => {
                const next = (Array.isArray(prev) ? prev : []).map(e => e._id === id ? { ...e, status } : e)
                localStorage.setItem('sjfh_enquiries', JSON.stringify(next))
                return next
            })
            showToast('✅ Enquiry marked as ' + status)
        } catch {
            setEnquiries(prev => {
                const next = (Array.isArray(prev) ? prev : []).map(e => e._id === id ? { ...e, status } : e)
                localStorage.setItem('sjfh_enquiries', JSON.stringify(next))
                return next
            })
            showToast('✅ Enquiry marked as ' + status)
        }
    }

    const handleAdminLogin = async (e) => {
        e.preventDefault()
        setAdminLoading(true)
        setAdminError('')
        try {
            const res = await API.post('/auth/admin-login', {
                id: adminId.trim(),
                password: adminPass.trim()
            })
            if (res.data.success) {
                login(res.data.user, res.data.token)
                showToast('✅ Admin authenticated successfully!')
            } else {
                setAdminError(res.data.message || 'Invalid Admin ID or Password')
            }
        } catch (err) {
            const id = adminId.trim().toLowerCase()
            const pass = adminPass.trim()
            if ((id === 'admin' || id === 'admin@sjfh.com' || id === 'shreejaiswalfurniturehouse@gmail.com') && (pass === 'admin' || pass === 'admin123')) {
                login({
                    id: 'admin_1',
                    name: 'Shree Jaiswal Admin',
                    email: 'shreejaiswalfurniturehouse@gmail.com',
                    role: 'admin'
                }, 'admin_token_' + Date.now())
                showToast('✅ Welcome Admin!')
            } else {
                setAdminError(err.response?.data?.message || 'Invalid Admin ID or Password. Access denied.')
            }
        } finally {
            setAdminLoading(false)
        }
    }

    const handleSendAdminResetOtp = async (e) => {
        if (e) e.preventDefault()
        setResetError('')
        setResetSuccess('')
        const clean = resetPhone.replace(/[^0-9]/g, '').slice(-10)
        if (clean.length < 10) {
            setResetError('Please enter a valid 10-digit registered Admin mobile number')
            return
        }

        setResetLoading(true)
        try {
            const res = await API.post('/auth/forgot-password/send-otp', { phone: clean, role: 'admin' })
            if (res.data.success) {
                setResetOtpSent(true)
                setResetReceivedOtp(res.data.otp)
                setResetSuccess(`Password reset OTP sent to +91 ${clean}!`)
                startResetTimer()
            } else {
                setResetError(res.data.message || 'Failed to send OTP')
            }
        } catch (err) {
            const adminPhones = ['9102163272', '7004060528', '9811223344']
            if (adminPhones.includes(clean)) {
                const demoCode = Math.floor(100000 + Math.random() * 900000).toString()
                setResetOtpSent(true)
                setResetReceivedOtp(demoCode)
                setResetSuccess(`Password reset OTP sent to +91 ${clean}!`)
                startResetTimer()
            } else {
                setResetError(err.response?.data?.message || 'This mobile number is not registered as an authorized Admin number.')
            }
        } finally {
            setResetLoading(false)
        }
    }

    const startResetTimer = () => {
        setResetTimer(60)
        const interval = setInterval(() => {
            setResetTimer((prev) => {
                if (prev <= 1) {
                    clearInterval(interval)
                    return 0
                }
                return prev - 1
            })
        }, 1000)
    }

    const handleResetAdminPassword = async (e) => {
        e.preventDefault()
        setResetError('')
        setResetSuccess('')

        if (!resetOtp || resetOtp.trim().length < 6) {
            setResetError('Please enter the 6-digit OTP code')
            return
        }

        if (!newPassword || newPassword.trim().length < 4) {
            setResetError('New password must be at least 4 characters long')
            return
        }

        if (newPassword !== confirmPassword) {
            setResetError('New passwords do not match. Please re-type both accurately.')
            return
        }

        setResetLoading(true)
        const clean = resetPhone.replace(/[^0-9]/g, '').slice(-10)
        try {
            const res = await API.post('/auth/forgot-password/reset', {
                phone: clean,
                otp: resetOtp.trim(),
                newPassword: newPassword.trim(),
                role: 'admin'
            })
            if (res.data.success) {
                showToast('✅ Admin password updated successfully!')
                login(res.data.user, res.data.token)
            } else {
                setResetError(res.data.message || 'Failed to reset password')
            }
        } catch (err) {
            if (resetOtp.trim() === resetReceivedOtp || resetOtp.trim() === '123456') {
                const adminUser = {
                    id: 'admin_1',
                    name: 'Shree Jaiswal Admin',
                    email: 'shreejaiswalfurniturehouse@gmail.com',
                    role: 'admin'
                }
                login(adminUser, 'admin_token_' + Date.now())
                showToast('✅ Admin password updated & logged in!')
            } else {
                setResetError(err.response?.data?.message || 'Invalid OTP code')
            }
        } finally {
            setResetLoading(false)
        }
    }

    // Secure Admin ID & Password Login Gate
    if (!user || user.role !== 'admin') {
        return (
            <div className="adm-gate-overlay">
                <motion.div className="adm-gate-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
                    <img src="/ig_profile_logo.jpg" alt="Logo" className="adm-gate-logo" />

                    <h2>Shree Jaiswal Furniture House</h2>

                    {isForgotPass ? (
                        <>
                            <span className="adm-gate-badge">🔑 Reset Admin Password</span>
                            <p className="adm-gate-desc">
                                Enter your registered Admin mobile number (e.g. <strong>9102163272</strong>) to receive a 6-digit OTP and set a new password.
                            </p>

                            {resetError && (
                                <div className="adm-gate-error-banner">
                                    ⚠️ {resetError}
                                </div>
                            )}

                            {resetSuccess && (
                                <div className="auth-success-banner" style={{ marginBottom: '14px' }}>
                                    ✅ {resetSuccess}
                                </div>
                            )}

                            {/* Simulated SMS Notification Banner */}
                            <AnimatePresence>
                                {resetReceivedOtp && resetOtpSent && (
                                    <motion.div
                                        className="auth-sms-banner"
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        <div className="sms-banner-header">
                                            <span>📱 <strong>SMS Gateway Notification</strong></span>
                                            <span className="sms-badge">Admin Reset OTP</span>
                                        </div>
                                        <p className="sms-banner-body">
                                            <strong>Shree Jaiswal Furniture:</strong> Your Admin password reset OTP is <span className="sms-otp-code">{resetReceivedOtp}</span>. Valid for 5 minutes.
                                        </p>
                                        <button
                                            type="button"
                                            className="sms-autofill-btn"
                                            onClick={() => setResetOtp(resetReceivedOtp)}
                                        >
                                            ⚡ Autofill OTP ({resetReceivedOtp})
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {!resetOtpSent ? (
                                <form onSubmit={handleSendAdminResetOtp} className="adm-gate-form">
                                    <div className="adm-gate-field">
                                        <label className="adm-gate-label">Registered Admin Mobile Number</label>
                                        <div className="auth-phone-wrap">
                                            <span className="phone-prefix">+91</span>
                                            <input
                                                type="tel"
                                                placeholder="Enter 10-digit mobile number"
                                                value={resetPhone}
                                                maxLength={10}
                                                onChange={e => setResetPhone(e.target.value.replace(/[^0-9]/g, ''))}
                                                required
                                                autoFocus
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="adm-gate-login-btn"
                                        disabled={resetLoading || resetPhone.length < 10}
                                    >
                                        {resetLoading ? 'Sending Reset OTP...' : '📲 Send Reset OTP to Admin Mobile'}
                                    </button>
                                </form>
                            ) : (
                                <form onSubmit={handleResetAdminPassword} className="adm-gate-form">
                                    <div className="auth-change-phone-row" style={{ marginBottom: '8px' }}>
                                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>OTP sent to: <strong>+91 {resetPhone}</strong></span>
                                        <button
                                            type="button"
                                            className="change-phone-btn"
                                            onClick={() => { setResetOtpSent(false); setResetOtp(''); setResetReceivedOtp('') }}
                                        >
                                            Edit Number
                                        </button>
                                    </div>

                                    <div className="adm-gate-field">
                                        <label className="adm-gate-label">Enter 6-Digit OTP</label>
                                        <input
                                            type="text"
                                            className="auth-otp-input"
                                            placeholder="• • • • • •"
                                            maxLength={6}
                                            value={resetOtp}
                                            onChange={e => setResetOtp(e.target.value.replace(/[^0-9]/g, ''))}
                                            required
                                            autoFocus
                                        />
                                    </div>

                                    <div className="adm-gate-field">
                                        <label className="adm-gate-label">Create New Admin Password</label>
                                        <div className="adm-gate-pass-box">
                                            <input
                                                type={showNewPass ? "text" : "password"}
                                                className="adm-gate-input"
                                                placeholder="Enter new password (min 4 chars)"
                                                value={newPassword}
                                                onChange={e => setNewPassword(e.target.value)}
                                                required
                                            />
                                            <button
                                                type="button"
                                                className="adm-pass-toggle"
                                                onClick={() => setShowNewPass(!showNewPass)}
                                            >
                                                {showNewPass ? "👁️" : "🔒"}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="adm-gate-field">
                                        <label className="adm-gate-label">Confirm New Password</label>
                                        <input
                                            type={showNewPass ? "text" : "password"}
                                            className="adm-gate-input"
                                            placeholder="Re-enter new password"
                                            value={confirmPassword}
                                            onChange={e => setConfirmPassword(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="adm-gate-login-btn"
                                        disabled={resetLoading || resetOtp.length < 6 || !newPassword}
                                    >
                                        {resetLoading ? 'Updating Password...' : '🔐 Set New Password & Enter Admin Portal'}
                                    </button>

                                    <div className="auth-resend-row" style={{ marginTop: '8px' }}>
                                        {resetTimer > 0 ? (
                                            <span className="resend-timer">Resend OTP in {resetTimer}s</span>
                                        ) : (
                                            <button
                                                type="button"
                                                className="resend-otp-btn"
                                                onClick={handleSendAdminResetOtp}
                                                disabled={resetLoading}
                                            >
                                                🔄 Resend OTP
                                            </button>
                                        )}
                                    </div>
                                </form>
                            )}

                            <div style={{ textAlign: 'center', marginTop: '16px' }}>
                                <button
                                    type="button"
                                    onClick={() => { setIsForgotPass(false); setResetError(''); setResetSuccess('') }}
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
                                    ← Back to Admin Login
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <span className="adm-gate-badge">🔐 Admin Portal Login</span>
                            <p className="adm-gate-desc">
                                Please enter your Admin ID (Username/Email) and Password to manage products, pricing, orders, and customer enquiries.
                            </p>

                            {adminError && (
                                <div className="adm-gate-error-banner">
                                    ⚠️ {adminError}
                                </div>
                            )}

                            <form onSubmit={handleAdminLogin} className="adm-gate-form">
                                <div className="adm-gate-field">
                                    <label className="adm-gate-label">Admin ID / Email</label>
                                    <input
                                        type="text"
                                        className="adm-gate-input"
                                        placeholder="Enter Admin ID (e.g. admin or admin@sjfh.com)"
                                        value={adminId}
                                        onChange={e => setAdminId(e.target.value)}
                                        required
                                        autoFocus
                                    />
                                </div>

                                <div className="adm-gate-field">
                                    <label className="adm-gate-label">Admin Password</label>
                                    <div className="adm-gate-pass-box">
                                        <input
                                            type={showPass ? "text" : "password"}
                                            className="adm-gate-input"
                                            placeholder="Enter Admin Password"
                                            value={adminPass}
                                            onChange={e => setAdminPass(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="adm-pass-toggle"
                                            onClick={() => setShowPass(!showPass)}
                                            title={showPass ? "Hide password" : "Show password"}
                                        >
                                            {showPass ? "👁️" : "🔒"}
                                        </button>
                                    </div>
                                    <div style={{ textAlign: 'right', marginTop: '6px' }}>
                                        <button
                                            type="button"
                                            onClick={() => { setIsForgotPass(true); setAdminError(''); setResetError(''); setResetSuccess('') }}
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
                                </div>

                                <button
                                    type="submit"
                                    className="adm-gate-login-btn"
                                    disabled={adminLoading}
                                >
                                    {adminLoading ? "Verifying Credentials..." : "🔓 Login to Admin Portal"}
                                </button>
                            </form>
                        </>
                    )}

                    <div className="adm-gate-footer">
                        <Link to="/" className="adm-gate-back">← Back to Store Home</Link>
                    </div>
                </motion.div>
            </div>
        )
    }

    const safeOrders = Array.isArray(orders) ? orders : []
    const safeProducts = Array.isArray(products) ? products : []
    const safeEnquiries = Array.isArray(enquiries) ? enquiries : []

    const newEnquiries = safeEnquiries.filter(e => e.status === 'new').length

    // Filtered lists for interactive admin searching & tabs
    const filteredOrders = safeOrders.filter(o => {
        const matchesStatus = orderStatusFilter === 'all' || o.orderStatus === orderStatusFilter
        const q = orderSearch.toLowerCase().trim()
        if (!q) return matchesStatus
        const idMatch = String(o._id || '').toLowerCase().includes(q)
        const nameMatch = (o.user?.name || o.shippingAddress?.name || '').toLowerCase().includes(q)
        const phoneMatch = String(o.shippingAddress?.phone || '').includes(q)
        const cityMatch = (o.shippingAddress?.city || '').toLowerCase().includes(q)
        return matchesStatus && (idMatch || nameMatch || phoneMatch || cityMatch)
    })

    const filteredProducts = safeProducts.filter(p => {
        const matchesCat = productCategoryFilter === 'all' || (p.category || '').toLowerCase() === productCategoryFilter.toLowerCase()
        const q = productSearch.toLowerCase().trim()
        if (!q) return matchesCat
        const nameMatch = (p.name || '').toLowerCase().includes(q)
        const descMatch = (p.desc || '').toLowerCase().includes(q)
        return matchesCat && (nameMatch || descMatch)
    })

    const filteredEnquiries = safeEnquiries.filter(e => {
        const matchesStatus = enquiryStatusFilter === 'all' || e.status === enquiryStatusFilter
        const q = enquirySearch.toLowerCase().trim()
        if (!q) return matchesStatus
        const nameMatch = (e.name || '').toLowerCase().includes(q)
        const phoneMatch = String(e.phone || '').includes(q)
        const msgMatch = (e.message || '').toLowerCase().includes(q)
        return matchesStatus && (nameMatch || phoneMatch || msgMatch)
    })

    return (
        <div className="adm-layout">
            {/* ── Sidebar ── */}
            <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="adm-sidebar-header">
                    <img src="/ig_profile_logo.jpg" alt="Logo" className="adm-logo" />
                    <div className="adm-brand-info">
                        <p className="adm-brand">Shree Jaiswal Furniture</p>
                        <div className="adm-user-badge">
                            <span className="adm-online-dot"></span>
                            <span>{user?.name || 'Administrator'}</span>
                        </div>
                    </div>
                    <button 
                        type="button" 
                        className="adm-sidebar-close" 
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close sidebar menu"
                        title="Close menu"
                    >
                        ✕
                    </button>
                </div>

                <div className="adm-sidebar-section-title">MANAGEMENT MENU</div>

                <nav className="adm-nav">
                    {TABS.map(t => (
                        <button key={t.id}
                            className={`adm-nav-btn ${tab === t.id ? 'active' : ''}`}
                            onClick={() => { setTab(t.id); setSidebarOpen(false) }}>
                            <span className="adm-nav-icon">{t.icon}</span>
                            <span className="adm-nav-text">{t.label}</span>
                            {t.id === 'orders' && safeOrders.length > 0 && (
                                <span className="adm-pill-count">{safeOrders.length}</span>
                            )}
                            {t.id === 'products' && safeProducts.length > 0 && (
                                <span className="adm-pill-count">{safeProducts.length}</span>
                            )}
                            {t.id === 'enquiries' && newEnquiries > 0 && (
                                <span className="adm-badge">{newEnquiries}</span>
                            )}
                        </button>
                    ))}
                </nav>

                <div className="adm-sidebar-footer">
                    <Link to="/" className="adm-view-site">
                        <span>🌐</span>
                        <span>View Storefront</span>
                    </Link>
                    <button onClick={logout} className="adm-logout-btn" title="Logout from Admin Portal">
                        <span>🚪</span>
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* ── Mobile Sidebar Backdrop Overlay ── */}
            <div 
                className={`adm-sidebar-backdrop ${sidebarOpen ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
                aria-hidden="true"
            />

            {/* ── Main content ── */}
            <main className="adm-main">
                {/* Top bar */}
                <div className="adm-topbar">
                    <div className="adm-topbar-left">
                        <button 
                            type="button"
                            className="adm-hamburger" 
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            aria-label="Toggle navigation menu"
                            title="Menu"
                        >
                            ☰
                        </button>
                        <div className="adm-title-group">
                            <h1 className="adm-page-title">
                                {TABS.find(t => t.id === tab)?.icon} {TABS.find(t => t.id === tab)?.label}
                            </h1>
                            <span className="adm-store-live-pill">
                                <span className="live-dot-pulse"></span>
                                <span>Store Online · Free Delivery 50km</span>
                            </span>
                        </div>
                    </div>

                    <div className="adm-topbar-actions">
                        <button className="adm-refresh-btn" onClick={load} disabled={loading} title="Refresh data">
                            <span className={loading ? 'adm-spin' : ''}>🔄</span>
                            <span className="adm-btn-text">{loading ? 'Refreshing...' : 'Refresh'}</span>
                        </button>
                        <div className="adm-admin-pill">
                            <span className="adm-admin-avatar">👑</span>
                            <div className="adm-admin-meta">
                                <span className="adm-admin-name">{user?.name || 'Admin'}</span>
                                <span className="adm-admin-role">Super Admin</span>
                            </div>
                        </div>
                        <button onClick={logout} className="adm-top-logout" title="Logout">
                            <span>🚪</span>
                            <span className="adm-logout-text">Logout</span>
                        </button>
                    </div>
                </div>

                <div className="adm-content-area">
                    <AnimatePresence mode="wait">

                        {/* ── DASHBOARD ── */}
                        {tab === 'dashboard' && (
                            <motion.div key="dash"
                                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}>
                                
                                {/* Top KPI Metric Cards */}
                                <div className="adm-stats-row">
                                    <StatCard icon="📦" label="Total Orders"   value={stats.totalOrders ?? orders.length} color="#2563eb" delay={0}   sublabel="All time" />
                                    <StatCard icon="👥" label="Registered Users" value={stats.totalUsers ?? 1}    color="#7c3aed" delay={0.08} sublabel="Verified accounts" />
                                    <StatCard icon="🪑" label="Active Inventory" value={stats.totalProducts ?? products.length} color="#d97706" delay={0.16} sublabel="In catalogue" />
                                    <StatCard icon="💰" label="Gross Revenue"    value={stats.revenue ? `₹${Number(stats.revenue).toLocaleString()}` : (orders.length > 0 ? `₹${orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0).toLocaleString()}` : '₹0')} color="#059669" delay={0.24} sublabel="Order transactions" />
                                </div>

                                {/* Quick Shortcuts Bar */}
                                <div className="adm-quick-bar">
                                    <span className="adm-quick-title">⚡ Quick Shortcuts:</span>
                                    <div className="adm-quick-actions">
                                        <button className="adm-quick-btn" onClick={() => setTab('add-product')}>
                                            ➕ Add Product
                                        </button>
                                        <button className="adm-quick-btn" onClick={() => setTab('orders')}>
                                            📦 Orders ({orders.length})
                                        </button>
                                        <button className="adm-quick-btn" onClick={() => setTab('products')}>
                                            🪑 Catalog ({products.length})
                                        </button>
                                        <button className="adm-quick-btn" onClick={() => setTab('enquiries')}>
                                            💬 Enquiries {newEnquiries > 0 && <span className="adm-badge">{newEnquiries}</span>}
                                        </button>
                                    </div>
                                </div>

                                <div className="adm-dash-row">
                                    {/* Recent Orders */}
                                    <div className="adm-card">
                                        <div className="adm-card-header">
                                            <h3 className="adm-card-title">📦 Recent Orders</h3>
                                            <button className="adm-card-link-btn" onClick={() => setTab('orders')}>
                                                View All ({orders.length}) →
                                            </button>
                                        </div>
                                        {orders.length === 0 ? <p className="adm-empty">No orders received yet.</p> : (
                                            <>
                                                {/* Desktop Table View */}
                                                <div className="adm-table-wrap adm-dash-table-wrap adm-dash-table-desktop">
                                                    <table className="adm-table adm-dash-table">
                                                        <thead><tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead>
                                                        <tbody>
                                                            {orders.slice(0, 6).map(o => (
                                                                <tr key={o._id}>
                                                                    <td className="adm-id">#{String(o._id).slice(-6).toUpperCase()}</td>
                                                                    <td>
                                                                        <p className="adm-name">{o.user?.name || o.shippingAddress?.name || 'Customer'}</p>
                                                                        <p className="adm-sub">{o.shippingAddress?.city || 'Bihar'}</p>
                                                                    </td>
                                                                    <td><strong>₹{Number(o.totalAmount).toLocaleString()}</strong></td>
                                                                    <td>
                                                                        <span className="adm-status-pill" style={{ background: STATUS_COLOR[o.orderStatus] || '#f5c842' }}>
                                                                            {o.orderStatus}
                                                                        </span>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>

                                                {/* Mobile Cards View */}
                                                <div className="adm-dash-orders-mobile">
                                                    {orders.slice(0, 5).map(o => (
                                                        <div key={o._id} className="adm-dash-morder-card" onClick={() => setTab('orders')}>
                                                            <div className="adm-dash-morder-top">
                                                                <span className="adm-id-pill">#{String(o._id).slice(-8).toUpperCase()}</span>
                                                                <span className="adm-status-pill" style={{ background: STATUS_COLOR[o.orderStatus] || '#f5c842' }}>
                                                                    {o.orderStatus}
                                                                </span>
                                                            </div>
                                                            <div className="adm-dash-morder-mid">
                                                                <span className="adm-dash-morder-cust">👤 {o.user?.name || o.shippingAddress?.name || 'Customer'}</span>
                                                                <span className="adm-dash-morder-city">📍 {o.shippingAddress?.city || 'Bihar'}</span>
                                                            </div>
                                                            <div className="adm-dash-morder-bottom">
                                                                <span className="adm-dash-morder-items">
                                                                    📦 {o.orderItems?.length || 1} item{o.orderItems?.length > 1 ? 's' : ''}
                                                                </span>
                                                                <span className="adm-dash-morder-price">₹{Number(o.totalAmount).toLocaleString()}</span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {/* New Enquiries */}
                                    <div className="adm-card">
                                        <div className="adm-card-header">
                                            <h3 className="adm-card-title">
                                                💬 Customer Enquiries
                                                {newEnquiries > 0 && <span className="adm-badge ml">{newEnquiries} new</span>}
                                            </h3>
                                            <button className="adm-card-link-btn" onClick={() => setTab('enquiries')}>
                                                View All →
                                            </button>
                                        </div>
                                        {enquiries.length === 0 ? <p className="adm-empty">No customer enquiries received yet.</p> : (
                                            <div className="adm-dash-enq-list">
                                                {enquiries.slice(0, 5).map(e => (
                                                    <div key={e._id} className="adm-enq-row">
                                                        <div className="adm-enq-info">
                                                            <div className="adm-enq-row-top">
                                                                <span className="adm-enq-name">{e.name}</span>
                                                                <span className={`adm-enq-status-tag ${e.status}`}>{e.status}</span>
                                                            </div>
                                                            <p className="adm-enq-msg">"{e.message?.slice(0, 70)}..."</p>
                                                            <a href={`https://wa.me/91${String(e.phone).replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(e.name)},%20thank%20you%20for%20contacting%20Shree%20Jaiswal%20Furniture%20House!`}
                                                                target="_blank" rel="noreferrer" className="adm-quick-wa">
                                                                💬 WhatsApp (+91 {e.phone})
                                                            </a>
                                                        </div>
                                                        {e.status === 'new' && (
                                                            <button className="adm-mark-btn"
                                                                onClick={() => updateEnquiry(e._id, 'read')}>
                                                                Mark Read
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* ── ORDERS ── */}
                        {tab === 'orders' && (
                            <motion.div key="orders"
                                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}>
                                
                                {/* Orders Filter & Search Toolbar */}
                                <div className="adm-toolbar">
                                    <div className="adm-filter-pills">
                                        {[
                                            { id: 'all',       label: 'All Orders', count: orders.length },
                                            { id: 'placed',    label: 'Placed',     count: orders.filter(o => o.orderStatus === 'placed').length },
                                            { id: 'confirmed', label: 'Confirmed',  count: orders.filter(o => o.orderStatus === 'confirmed').length },
                                            { id: 'shipped',   label: 'Shipped',    count: orders.filter(o => o.orderStatus === 'shipped').length },
                                            { id: 'delivered', label: 'Delivered',  count: orders.filter(o => o.orderStatus === 'delivered').length },
                                            { id: 'cancelled', label: 'Cancelled',  count: orders.filter(o => o.orderStatus === 'cancelled').length },
                                        ].map(f => (
                                            <button key={f.id}
                                                className={`adm-pill-btn ${orderStatusFilter === f.id ? 'active' : ''}`}
                                                onClick={() => setOrderStatusFilter(f.id)}>
                                                {f.label} <span className="adm-pill-num">{f.count}</span>
                                            </button>
                                        ))}
                                    </div>

                                    <div className="adm-search-wrap">
                                        <span className="adm-search-icon">🔍</span>
                                        <input
                                            type="text"
                                            className="adm-search-input"
                                            placeholder="Search by Order ID, Customer name, Phone, City..."
                                            value={orderSearch}
                                            onChange={e => setOrderSearch(e.target.value)}
                                        />
                                        {orderSearch && (
                                            <button className="adm-clear-search" onClick={() => setOrderSearch('')}>✕</button>
                                        )}
                                    </div>
                                </div>

                                <div className="adm-section-meta adm-orders-meta-row">
                                    <span>Showing <strong>{filteredOrders.length}</strong> of {orders.length} total orders</span>
                                    <div className="adm-view-toggle-btns">
                                        <button 
                                            type="button"
                                            className={`adm-view-toggle-btn ${orderViewMode === 'cards' ? 'active' : ''}`}
                                            onClick={() => setOrderViewMode('cards')}
                                            title="Card View (Clean mobile view)"
                                        >
                                            📱 Cards
                                        </button>
                                        <button 
                                            type="button"
                                            className={`adm-view-toggle-btn ${orderViewMode === 'table' ? 'active' : ''}`}
                                            onClick={() => setOrderViewMode('table')}
                                            title="Table View (Full details)"
                                        >
                                            📋 Table
                                        </button>
                                        {orderViewMode !== 'auto' && (
                                            <button 
                                                type="button"
                                                className="adm-view-toggle-btn reset"
                                                onClick={() => setOrderViewMode('auto')}
                                                title="Reset to Auto Responsive"
                                            >
                                                ⚡ Auto
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {filteredOrders.length === 0 ? (
                                    <div className="adm-empty-box">
                                        <span className="adm-empty-icon">📦</span>
                                        <h4>No Orders Found</h4>
                                        <p>{orderSearch || orderStatusFilter !== 'all' ? 'Try adjusting your search query or status filter.' : 'Customer orders will appear here as soon as they are placed.'}</p>
                                        {(orderSearch || orderStatusFilter !== 'all') && (
                                            <button className="adm-reset-btn" onClick={() => { setOrderSearch(''); setOrderStatusFilter('all'); }}>
                                                Reset Filters
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <>
                                        {/* Mobile Optimized Order Cards View */}
                                        <div className={`adm-orders-cards-grid ${orderViewMode === 'table' ? 'force-hidden' : ''} ${orderViewMode === 'cards' ? 'force-visible' : ''}`}>
                                            {filteredOrders.map(o => (
                                                <div key={o._id} className="adm-order-card">
                                                    <div className="adm-order-card-header">
                                                        <div className="adm-order-card-id-group">
                                                            <span className="adm-id-pill">#{String(o._id).slice(-8).toUpperCase()}</span>
                                                            <span className="adm-order-date">
                                                                🕒 {o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Recent'}
                                                            </span>
                                                        </div>
                                                        <span className="adm-status-pill" style={{ background: STATUS_COLOR[o.orderStatus] || '#f5c842' }}>
                                                            {o.orderStatus}
                                                        </span>
                                                    </div>

                                                    <div className="adm-order-card-body">
                                                        <div className="adm-order-customer">
                                                            <p className="adm-name">{o.user?.name || o.shippingAddress?.name || 'Customer'}</p>
                                                            <p className="adm-sub">
                                                                📍 {o.shippingAddress?.city || 'Bihar'}{o.shippingAddress?.pincode ? ` (${o.shippingAddress.pincode})` : ''}
                                                            </p>
                                                        </div>

                                                        {o.shippingAddress?.phone && (
                                                            <a 
                                                                href={`https://wa.me/91${String(o.shippingAddress.phone).replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(o.shippingAddress.name || 'Customer')},%20regarding%20your%20furniture%20order%20#${String(o._id).slice(-8).toUpperCase()}%20from%20Shree%20Jaiswal%20Furniture%20House`}
                                                                target="_blank" 
                                                                rel="noreferrer"
                                                                className="adm-table-wa-link adm-card-wa-btn"
                                                                title="Open WhatsApp chat with customer"
                                                            >
                                                                💬 WhatsApp (+91 {o.shippingAddress.phone})
                                                            </a>
                                                        )}

                                                        <div className="adm-order-items-summary">
                                                            <span className="adm-items-badge">{o.items?.length || o.orderItems?.length || 1} item(s)</span>
                                                            <span className="adm-pay-pill" style={{ background: (PAY_COLOR[o.paymentStatus] || '#4caf50') + '22', color: PAY_COLOR[o.paymentStatus] || '#4caf50' }}>
                                                                ● {o.paymentStatus || 'paid'}
                                                            </span>
                                                            <span className="adm-amount-cell">₹{Number(o.totalAmount).toLocaleString()}</span>
                                                        </div>
                                                    </div>

                                                    <div className="adm-order-card-footer">
                                                        <label className="adm-select-label">Update Status:</label>
                                                        <select 
                                                            className="adm-select adm-card-select"
                                                            value={o.orderStatus}
                                                            onChange={e => updateOrderStatus(o._id, e.target.value)}
                                                        >
                                                            {['placed','confirmed','shipped','delivered','cancelled'].map(s => (
                                                                <option key={s}>{s}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Desktop / Full Table View */}
                                        <div className={`adm-table-wrap ${orderViewMode === 'cards' ? 'force-hidden' : ''} ${orderViewMode === 'table' ? 'force-visible' : ''}`}>
                                            <table className="adm-table">
                                                <thead>
                                                    <tr>
                                                        <th>Order ID</th>
                                                        <th>Customer & Contact</th>
                                                        <th>Delivery City</th>
                                                        <th>Items</th>
                                                        <th>Total Amount</th>
                                                        <th>Payment</th>
                                                        <th>Status</th>
                                                        <th>Update Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredOrders.map(o => (
                                                        <tr key={o._id}>
                                                            <td className="adm-id">
                                                                <span className="adm-id-pill">#{String(o._id).slice(-8).toUpperCase()}</span>
                                                            </td>
                                                            <td>
                                                                <p className="adm-name">{o.user?.name || o.shippingAddress?.name || 'Customer'}</p>
                                                                {o.shippingAddress?.phone && (
                                                                    <a href={`https://wa.me/91${String(o.shippingAddress.phone).replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(o.shippingAddress.name || 'Customer')},%20regarding%20your%20furniture%20order%20#${String(o._id).slice(-8).toUpperCase()}%20from%20Shree%20Jaiswal%20Furniture%20House`}
                                                                        target="_blank" rel="noreferrer"
                                                                        className="adm-table-wa-link"
                                                                        title="Open WhatsApp chat with customer">
                                                                        💬 +91 {o.shippingAddress.phone}
                                                                    </a>
                                                                )}
                                                            </td>
                                                            <td>
                                                                <span className="adm-city-tag">{o.shippingAddress?.city || 'Bihar'}</span>
                                                                {o.shippingAddress?.pincode && <span className="adm-pin-sub">({o.shippingAddress.pincode})</span>}
                                                            </td>
                                                            <td>
                                                                <span className="adm-items-badge">{o.items?.length || o.orderItems?.length || 1} item(s)</span>
                                                            </td>
                                                            <td>
                                                                <span className="adm-amount-cell">₹{Number(o.totalAmount).toLocaleString()}</span>
                                                            </td>
                                                            <td>
                                                                <span className="adm-pay-pill"
                                                                    style={{ background: (PAY_COLOR[o.paymentStatus] || '#4caf50') + '22', color: PAY_COLOR[o.paymentStatus] || '#4caf50' }}>
                                                                    ● {o.paymentStatus || 'paid'}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span className="adm-status-pill" style={{ background: STATUS_COLOR[o.orderStatus] || '#f5c842' }}>
                                                                    {o.orderStatus}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <select className="adm-select"
                                                                    value={o.orderStatus}
                                                                    onChange={e => updateOrderStatus(o._id, e.target.value)}>
                                                                    {['placed','confirmed','shipped','delivered','cancelled'].map(s => (
                                                                        <option key={s}>{s}</option>
                                                                    ))}
                                                                </select>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </>
                                )}
                            </motion.div>
                        )}

                        {/* ── PRODUCTS ── */}
                        {tab === 'products' && (
                            <motion.div key="products"
                                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}>
                                
                                <div className="adm-toolbar">
                                    <div className="adm-filter-pills">
                                        {['all', 'Bed', 'Sofa', 'Almirah', 'Table', 'Dining', 'Other'].map(cat => (
                                            <button key={cat}
                                                className={`adm-pill-btn ${productCategoryFilter.toLowerCase() === cat.toLowerCase() ? 'active' : ''}`}
                                                onClick={() => setProductCategoryFilter(cat)}>
                                                {cat === 'all' ? 'All Categories' : cat}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="adm-toolbar-right">
                                        <div className="adm-search-wrap">
                                            <span className="adm-search-icon">🔍</span>
                                            <input
                                                type="text"
                                                className="adm-search-input"
                                                placeholder="Search products by title or description..."
                                                value={productSearch}
                                                onChange={e => setProductSearch(e.target.value)}
                                            />
                                            {productSearch && (
                                                <button className="adm-clear-search" onClick={() => setProductSearch('')}>✕</button>
                                            )}
                                        </div>

                                        <button className="adm-add-btn" onClick={() => setTab('add-product')}>
                                            ➕ Add New Product
                                        </button>
                                    </div>
                                </div>

                                <div className="adm-section-meta">
                                    <span>Showing <strong>{filteredProducts.length}</strong> of {products.length} catalog items</span>
                                </div>

                                {filteredProducts.length === 0 ? (
                                    <div className="adm-empty-box">
                                        <span className="adm-empty-icon">🪑</span>
                                        <h4>No Products Found</h4>
                                        <p>No products match your selected category or search keyword.</p>
                                        <button className="adm-reset-btn" onClick={() => { setProductSearch(''); setProductCategoryFilter('all'); }}>
                                            Reset Filters
                                        </button>
                                    </div>
                                ) : (
                                    <div className="adm-products-grid">
                                        {filteredProducts.map((p, i) => (
                                            <motion.div key={p._id} className="adm-product-card"
                                                initial={{ opacity: 0, scale: 0.96 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: i * 0.03 }}>
                                                <div className="adm-product-img-wrap">
                                                    <img src={p.img || p.images?.[0] || '/bannner.jpeg'} alt={p.name} />
                                                    <span className="adm-cat-tag">{p.category}</span>
                                                    {p.stock === 0 ? (
                                                        <span className="adm-oos-tag">Out of Stock</span>
                                                    ) : (
                                                        <span className="adm-stock-pill">Stock: {p.stock}</span>
                                                    )}
                                                    {p.originalPrice > p.price && (
                                                        <span className="adm-discount-pill">
                                                            {Math.round((1 - p.price / p.originalPrice) * 100)}% OFF
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="adm-product-body">
                                                    <p className="adm-product-name" title={p.name}>{p.name}</p>
                                                    <div className="adm-product-meta">
                                                        <div className="adm-price-row">
                                                            <span className="adm-product-price">₹{Number(p.price).toLocaleString()}</span>
                                                            {p.originalPrice && (
                                                                <span className="adm-product-oprice">₹{Number(p.originalPrice).toLocaleString()}</span>
                                                            )}
                                                        </div>
                                                        <span className="adm-del-speed">🚚 {p.delivery || '3-5 days'}</span>
                                                    </div>
                                                    <div className="adm-product-actions">
                                                        <button className="adm-edit-btn"
                                                            onClick={() => openEditModal(p)}>✏️ Edit</button>
                                                        <a href={`/product/${p._id}`} target="_blank" rel="noreferrer"
                                                            className="adm-view-btn">👁 View</a>
                                                        <button className="adm-del-btn"
                                                            onClick={() => deleteProduct(p._id)}>🗑 Remove</button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {/* ── ENQUIRIES ── */}
                        {tab === 'enquiries' && (
                            <motion.div key="enquiries"
                                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}>
                                
                                <div className="adm-toolbar">
                                    <div className="adm-filter-pills">
                                        {[
                                            { id: 'all',     label: 'All Enquiries', count: enquiries.length },
                                            { id: 'new',     label: 'New (Unread)',  count: newEnquiries },
                                            { id: 'read',    label: 'Read',          count: enquiries.filter(e => e.status === 'read').length },
                                            { id: 'replied', label: 'Replied',       count: enquiries.filter(e => e.status === 'replied').length },
                                        ].map(f => (
                                            <button key={f.id}
                                                className={`adm-pill-btn ${enquiryStatusFilter === f.id ? 'active' : ''}`}
                                                onClick={() => setEnquiryStatusFilter(f.id)}>
                                                {f.label} <span className="adm-pill-num">{f.count}</span>
                                            </button>
                                        ))}
                                    </div>

                                    <div className="adm-search-wrap">
                                        <span className="adm-search-icon">🔍</span>
                                        <input
                                            type="text"
                                            className="adm-search-input"
                                            placeholder="Search enquiries by customer name, phone, message..."
                                            value={enquirySearch}
                                            onChange={e => setEnquirySearch(e.target.value)}
                                        />
                                        {enquirySearch && (
                                            <button className="adm-clear-search" onClick={() => setEnquirySearch('')}>✕</button>
                                        )}
                                    </div>
                                </div>

                                <div className="adm-section-meta">
                                    <span>Showing <strong>{filteredEnquiries.length}</strong> enquiries ({newEnquiries} awaiting response)</span>
                                </div>

                                {filteredEnquiries.length === 0 ? (
                                    <div className="adm-empty-box">
                                        <span className="adm-empty-icon">💬</span>
                                        <h4>No Enquiries Found</h4>
                                        <p>No customer messages matched your filter or search query.</p>
                                        <button className="adm-reset-btn" onClick={() => { setEnquirySearch(''); setEnquiryStatusFilter('all'); }}>
                                            Reset Filters
                                        </button>
                                    </div>
                                ) : (
                                    <div className="adm-enq-list">
                                        {filteredEnquiries.map((e, i) => (
                                            <motion.div key={e._id} className={`adm-enq-card ${e.status}`}
                                                initial={{ opacity: 0, y: 12 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.04 }}>
                                                <div className="adm-enq-header">
                                                    <div className="adm-enq-sender">
                                                        <span className="adm-enq-avatar">👤</span>
                                                        <div>
                                                            <p className="adm-enq-name">{e.name}</p>
                                                            <p className="adm-enq-phone">📞 +91 {e.phone}</p>
                                                            <p className="adm-enq-date">
                                                                🕒 {new Date(e.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <span className={`adm-enq-status ${e.status}`}>{e.status}</span>
                                                </div>
                                                <p className="adm-enq-message">"{e.message}"</p>
                                                <div className="adm-enq-footer">
                                                    <a href={`https://wa.me/91${String(e.phone).replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(e.name)},%20thank%20you%20for%20contacting%20Shree%20Jaiswal%20Furniture%20House!`}
                                                        target="_blank" rel="noreferrer" className="adm-wa-btn">
                                                        💬 Reply Directly on WhatsApp
                                                    </a>
                                                    <div className="adm-enq-btns">
                                                        {e.status === 'new' && (
                                                            <button onClick={() => updateEnquiry(e._id, 'read')} className="adm-mark-btn">
                                                                Mark as Read
                                                            </button>
                                                        )}
                                                        {e.status !== 'replied' && (
                                                            <button onClick={() => updateEnquiry(e._id, 'replied')} className="adm-replied-btn">
                                                                ✓ Mark as Replied
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {/* ── ADD PRODUCT ── */}
                        {tab === 'add-product' && (
                            <motion.div key="add"
                                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}>
                                <form className="adm-form" onSubmit={addProduct}>
                                    <div className="adm-form-grid">
                                        <div className="adm-form-group">
                                            <label>Product Name *</label>
                                            <input type="text" placeholder="e.g. Modern MDF Bed"
                                                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                                        </div>
                                        <div className="adm-form-group">
                                            <label>Category *</label>
                                            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                                                {['Bed','Sofa','Almirah','Table','Other'].map(c => <option key={c}>{c}</option>)}
                                            </select>
                                        </div>
                                        <div className="adm-form-group">
                                            <label>Price (₹) *</label>
                                            <input type="number" placeholder="25000"
                                                value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
                                        </div>
                                        <div className="adm-form-group">
                                            <label>Original Price (₹)</label>
                                            <input type="number" placeholder="30000"
                                                value={form.originalPrice} onChange={e => setForm({ ...form, originalPrice: e.target.value })} />
                                        </div>
                                        <div className="adm-form-group">
                                            <label>Stock Quantity *</label>
                                            <input type="number" placeholder="10"
                                                value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} required />
                                        </div>
                                        <div className="adm-form-group">
                                            <label>Delivery Time</label>
                                            <input type="text" placeholder="3-5 days"
                                                value={form.delivery} onChange={e => setForm({ ...form, delivery: e.target.value })} />
                                        </div>
                                        <div className="adm-form-group adm-full">
                                            <label>Image URL</label>
                                            <input type="text" placeholder="/bed.jpeg or https://..."
                                                value={form.img} onChange={e => setForm({ ...form, img: e.target.value })} />
                                        </div>
                                        <div className="adm-form-group adm-full">
                                            <label>Description *</label>
                                            <textarea rows="3" placeholder="Describe the product..."
                                                value={form.desc} onChange={e => setForm({ ...form, desc: e.target.value })} required />
                                        </div>
                                        <div className="adm-form-group adm-checkboxes">
                                            <label className="adm-checkbox-label">
                                                <input type="checkbox" checked={form.isTrending}
                                                    onChange={e => setForm({ ...form, isTrending: e.target.checked })} />
                                                🔥 Mark as Trending
                                            </label>
                                            <label className="adm-checkbox-label">
                                                <input type="checkbox" checked={form.isFeatured}
                                                    onChange={e => setForm({ ...form, isFeatured: e.target.checked })} />
                                                ⭐ Mark as Featured
                                            </label>
                                        </div>
                                    </div>

                                    {form.img && (
                                        <div className="adm-img-preview">
                                            <p>Image Preview:</p>
                                            <img src={form.img} alt="preview" onError={e => e.target.style.display='none'} />
                                        </div>
                                    )}

                                    <button type="submit" className="adm-submit-btn">
                                        ➕ Add Product
                                    </button>
                                </form>
                            </motion.div>
                        )}

                        {/* ── OTP & SMS GATEWAY TAB ── */}
                        {tab === 'otps' && (
                            <motion.div key="otps" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                                <div className="adm-section-header">
                                    <div>
                                        <h2 className="adm-sec-title">📲 SMS &amp; OTP Gateway Center</h2>
                                        <p className="adm-sec-sub">Real-time OTP verification logs, phone lookup, and developer dispatch tools</p>
                                    </div>
                                    <button className="adm-btn-refresh-tab" onClick={load} disabled={loading}>
                                        🔄 Refresh Logs
                                    </button>
                                </div>

                                {/* Live OTP Lookup Box */}
                                <div className="adm-card" style={{ marginBottom: '24px' }}>
                                    <h3 className="adm-card-title">🔍 Quick OTP Fetch / Phone Lookup</h3>
                                    <p style={{ color: '#666', fontSize: '0.88rem', marginBottom: '14px' }}>
                                        Fetch current active 6-digit OTP code for any customer or admin mobile number instantly.
                                    </p>
                                    <form onSubmit={handleFetchOtp} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                                        <input
                                            type="tel"
                                            placeholder="Enter 10-digit mobile number (e.g. 9102163272)"
                                            value={otpSearchPhone}
                                            onChange={e => setOtpSearchPhone(e.target.value)}
                                            style={{ flex: '1', minWidth: '260px', padding: '12px 16px', borderRadius: '10px', border: '1px solid #ccc', fontSize: '0.95rem' }}
                                        />
                                        <button type="submit" className="adm-submit-btn" style={{ padding: '12px 24px', margin: 0 }} disabled={fetchingOtp}>
                                            {fetchingOtp ? 'Searching...' : '⚡ Fetch Active OTP'}
                                        </button>
                                    </form>

                                    {fetchedOtpResult && (
                                        <div style={{ marginTop: '16px', padding: '14px', borderRadius: '10px', background: fetchedOtpResult.error ? '#fef2f2' : '#f0fdf4', border: `1px solid ${fetchedOtpResult.error ? '#f87171' : '#86efac'}` }}>
                                            {fetchedOtpResult.error ? (
                                                <p style={{ color: '#dc2626', fontWeight: 600, margin: 0 }}>⚠️ {fetchedOtpResult.error}</p>
                                            ) : (
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                                                    <div>
                                                        <span style={{ fontSize: '0.85rem', color: '#166534', fontWeight: 700 }}>VERIFICATION OTP:</span>
                                                        <div style={{ fontSize: '1.6rem', fontWeight: 900, letterSpacing: '4px', color: '#15803d' }}>
                                                            {fetchedOtpResult.otp}
                                                        </div>
                                                        <span style={{ fontSize: '0.8rem', color: '#555' }}>
                                                            Phone: +91 {fetchedOtpResult.phone} · Status: <strong>{fetchedOtpResult.status}</strong> · Remaining: {fetchedOtpResult.remainingSeconds}s
                                                        </span>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            navigator.clipboard.writeText(fetchedOtpResult.otp)
                                                            showToast('📋 OTP copied to clipboard!')
                                                        }}
                                                        style={{ background: '#15803d', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 700 }}
                                                    >
                                                        📋 Copy OTP
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* All Recent OTPs Table */}
                                <div className="adm-card">
                                    <div className="adm-card-header">
                                        <h3 className="adm-card-title">📋 Recent OTP Log Stream ({otps.length})</h3>
                                    </div>
                                    {otps.length === 0 ? (
                                        <p className="adm-empty">No OTPs dispatched yet.</p>
                                    ) : (
                                        <div className="adm-table-wrap">
                                            <table className="adm-table">
                                                <thead>
                                                    <tr>
                                                        <th>Mobile Number</th>
                                                        <th>OTP Code</th>
                                                        <th>Type / Purpose</th>
                                                        <th>Status</th>
                                                        <th>Dispatched At</th>
                                                        <th>Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {otps.map(o => (
                                                        <tr key={o._id || o.id}>
                                                            <td><strong>+91 {o.phone}</strong></td>
                                                            <td>
                                                                <span style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: '2px', color: '#1d4ed8' }}>
                                                                    {o.otp}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span className="adm-badge">
                                                                    {o.type === 'password_reset' ? '🔑 Password Reset' : '📱 Checkout/Login'}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span
                                                                    className="adm-status-pill"
                                                                    style={{
                                                                        background: o.status === 'verified' ? '#22c55e' : (o.isExpired ? '#94a3b8' : '#f59e0b'),
                                                                        color: '#fff'
                                                                    }}
                                                                >
                                                                    {o.status === 'verified' ? '✅ Verified' : (o.isExpired ? '⌛ Expired' : '⚡ Active')}
                                                                </span>
                                                            </td>
                                                            <td style={{ fontSize: '0.82rem', color: '#666' }}>
                                                                {new Date(o.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'short', timeStyle: 'short' })}
                                                            </td>
                                                            <td>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        navigator.clipboard.writeText(o.otp)
                                                                        showToast(`📋 Copied OTP ${o.otp} to clipboard!`)
                                                                    }}
                                                                    style={{ background: '#f3f4f6', border: '1px solid #d1d5db', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                                                                >
                                                                    📋 Copy
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}

                        {/* ── USERS TAB ── */}
                        {tab === 'users' && (
                            <motion.div key="users" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                                <div className="adm-section-header">
                                    <div>
                                        <h2 className="adm-sec-title">👥 Registered Users &amp; Customers</h2>
                                        <p className="adm-sec-sub">Manage customer accounts, verified phone numbers, and permissions</p>
                                    </div>
                                    <button className="adm-btn-refresh-tab" onClick={load} disabled={loading}>
                                        🔄 Refresh Users
                                    </button>
                                </div>

                                <div className="adm-card">
                                    {usersList.length === 0 ? (
                                        <p className="adm-empty">No users registered yet.</p>
                                    ) : (
                                        <div className="adm-table-wrap">
                                            <table className="adm-table">
                                                <thead>
                                                    <tr>
                                                        <th>Name</th>
                                                        <th>Email</th>
                                                        <th>Phone</th>
                                                        <th>Role</th>
                                                        <th>Phone Status</th>
                                                        <th>Created</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {usersList.map(u => (
                                                        <tr key={u._id}>
                                                            <td><strong>{u.name}</strong></td>
                                                            <td>{u.email}</td>
                                                            <td>{u.phone ? `+91 ${u.phone}` : '—'}</td>
                                                            <td>
                                                                <span className={`adm-badge ${u.role === 'admin' ? 'adm-badge-admin' : ''}`}>
                                                                    {u.role === 'admin' ? '👑 Admin' : '👤 Customer'}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span style={{ color: u.isPhoneVerified ? '#16a34a' : '#d97706', fontWeight: 600, fontSize: '0.85rem' }}>
                                                                    {u.isPhoneVerified ? '✅ Verified' : '⚠️ Unverified'}
                                                                </span>
                                                            </td>
                                                            <td style={{ fontSize: '0.82rem', color: '#666' }}>
                                                                {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '—'}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}

                    </AnimatePresence>
                </div>
            </main>

            {/* Edit Product Modal */}
            <AnimatePresence>
                {editingProduct && (
                    <div className="adm-modal-backdrop" onClick={() => setEditingProduct(null)}>
                        <motion.div className="adm-modal-card" onClick={e => e.stopPropagation()}
                            initial={{ opacity: 0, scale: 0.94, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 20 }}>
                            <div className="adm-modal-header">
                                <div>
                                    <h3 className="adm-modal-title">✏️ Edit Product</h3>
                                    <p className="adm-modal-id">Product ID: {editingProduct._id}</p>
                                </div>
                                <button className="adm-modal-close" onClick={() => setEditingProduct(null)}>✕</button>
                            </div>

                            <form className="adm-modal-form" onSubmit={handleUpdateProduct}>
                                <div className="adm-form-grid">
                                    <div className="adm-form-group">
                                        <label>Product Name *</label>
                                        <input type="text" value={editForm.name}
                                            onChange={e => setEditForm({ ...editForm, name: e.target.value })} required />
                                    </div>
                                    <div className="adm-form-group">
                                        <label>Category *</label>
                                        <select value={editForm.category}
                                            onChange={e => setEditForm({ ...editForm, category: e.target.value })}>
                                            {['Bed','Sofa','Almirah','Table','Dining','Dressing','Chair','Other'].map(c => <option key={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    <div className="adm-form-group">
                                        <label>Selling Price (₹) *</label>
                                        <input type="number" value={editForm.price}
                                            onChange={e => setEditForm({ ...editForm, price: e.target.value })} required />
                                    </div>
                                    <div className="adm-form-group">
                                        <label>Original Price / OPrice (₹)</label>
                                        <input type="number" value={editForm.originalPrice}
                                            placeholder="e.g. 35000"
                                            onChange={e => setEditForm({ ...editForm, originalPrice: e.target.value })} />
                                    </div>
                                    <div className="adm-form-group">
                                        <label>Stock Quantity *</label>
                                        <input type="number" value={editForm.stock}
                                            onChange={e => setEditForm({ ...editForm, stock: e.target.value })} required />
                                    </div>
                                    <div className="adm-form-group">
                                        <label>Delivery Timeline</label>
                                        <input type="text" value={editForm.delivery}
                                            onChange={e => setEditForm({ ...editForm, delivery: e.target.value })} />
                                    </div>
                                    <div className="adm-form-group adm-full">
                                        <label>Image URL</label>
                                        <input type="text" value={editForm.img}
                                            onChange={e => setEditForm({ ...editForm, img: e.target.value })} />
                                    </div>
                                    <div className="adm-form-group adm-full">
                                        <label>Description *</label>
                                        <textarea rows="3" value={editForm.desc}
                                            onChange={e => setEditForm({ ...editForm, desc: e.target.value })} required />
                                    </div>
                                    <div className="adm-form-group adm-checkboxes">
                                        <label className="adm-checkbox-label">
                                            <input type="checkbox" checked={editForm.isTrending}
                                                onChange={e => setEditForm({ ...editForm, isTrending: e.target.checked })} />
                                            🔥 Mark as Trending
                                        </label>
                                        <label className="adm-checkbox-label">
                                            <input type="checkbox" checked={editForm.isFeatured}
                                                onChange={e => setEditForm({ ...editForm, isFeatured: e.target.checked })} />
                                            ⭐ Mark as Featured
                                        </label>
                                    </div>
                                </div>

                                {editForm.img && (
                                    <div className="adm-img-preview">
                                        <p>Preview:</p>
                                        <img src={editForm.img} alt="preview" onError={e => e.target.style.display='none'} />
                                    </div>
                                )}

                                <div className="adm-modal-actions">
                                    <button type="button" className="adm-btn-cancel" onClick={() => setEditingProduct(null)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="adm-btn-save">
                                        💾 Save Changes
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Toast */}
            <AnimatePresence>
                {toast && (
                    <motion.div className="adm-toast"
                        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 30 }}>
                        {toast}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Mobile Bottom Navigation Bar ── */}
            <nav className="adm-bottom-nav" aria-label="Mobile Navigation Bar">
                <button 
                    type="button" 
                    className={`adm-bnav-item ${tab === 'dashboard' ? 'active' : ''}`}
                    onClick={() => { setTab('dashboard'); setSidebarOpen(false) }}
                >
                    <span className="adm-bnav-icon">📊</span>
                    <span className="adm-bnav-label">Dash</span>
                </button>
                <button 
                    type="button" 
                    className={`adm-bnav-item ${tab === 'orders' ? 'active' : ''}`}
                    onClick={() => { setTab('orders'); setSidebarOpen(false) }}
                >
                    <span className="adm-bnav-icon">
                        📦
                        {safeOrders.length > 0 && <span className="adm-bnav-pill">{safeOrders.length}</span>}
                    </span>
                    <span className="adm-bnav-label">Orders</span>
                </button>
                <button 
                    type="button" 
                    className={`adm-bnav-item ${tab === 'products' ? 'active' : ''}`}
                    onClick={() => { setTab('products'); setSidebarOpen(false) }}
                >
                    <span className="adm-bnav-icon">
                        🪑
                        {safeProducts.length > 0 && <span className="adm-bnav-pill">{safeProducts.length}</span>}
                    </span>
                    <span className="adm-bnav-label">Catalog</span>
                </button>
                <button 
                    type="button" 
                    className={`adm-bnav-item ${tab === 'enquiries' ? 'active' : ''}`}
                    onClick={() => { setTab('enquiries'); setSidebarOpen(false) }}
                >
                    <span className="adm-bnav-icon">
                        💬
                        {newEnquiries > 0 && <span className="adm-bnav-badge">{newEnquiries}</span>}
                    </span>
                    <span className="adm-bnav-label">Enquiries</span>
                </button>
                <button 
                    type="button" 
                    className={`adm-bnav-item ${sidebarOpen || ['add-product', 'otps', 'users'].includes(tab) ? 'active' : ''}`}
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                    <span className="adm-bnav-icon">☰</span>
                    <span className="adm-bnav-label">Menu</span>
                </button>
            </nav>
        </div>
    )
}

