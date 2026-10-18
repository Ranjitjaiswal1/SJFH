import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import ScrollToTop from '../components/ScrollToTop'
import API from '../api'

const OWNER_WHATSAPP = '919102163272'
const STORE_EMAIL = 'shreejaiswalfurniturehouse@gmail.com'

const STEPS = ['placed', 'confirmed', 'shipped', 'delivered']
const STEP_LABELS = { 
    placed: '📋 Order Placed', 
    confirmed: '✅ Confirmed', 
    shipped: '🚚 Out for Delivery', 
    delivered: '🏠 Delivered' 
}
const statusColor = { 
    placed: '#f59e0b', 
    confirmed: '#3b82f6', 
    shipped: '#8b5cf6', 
    delivered: '#10b981', 
    cancelled: '#ef4444' 
}

function TrackingBar({ status }) {
    const currentStep = STEPS.indexOf(status)
    return (
        <div className="tracking-bar">
            {STEPS.map((step, i) => (
                <div key={step} className={`tracking-step ${i <= currentStep ? 'done' : ''}`}>
                    <motion.div className="tracking-dot"
                        initial={{ scale: 0 }} animate={{ scale: 1 }}
                        transition={{ delay: i * 0.15, type: 'spring' }} />
                    <span>{STEP_LABELS[step]}</span>
                    {i < STEPS.length - 1 && (
                        <div className={`tracking-line ${i < currentStep ? 'done' : ''}`} />
                    )}
                </div>
            ))}
        </div>
    )
}

export default function OrdersPage() {
    const location = useLocation()
    const successState = location.state?.success ? location.state : null
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [expanded, setExpanded] = useState(null)

    // Build WhatsApp message for any order
    const getOwnerWhatsAppLink = (order) => {
        const orderId = String(order._id || '').slice(-6).toUpperCase()
        const customerName = order.shippingAddress?.name || order.user?.name || 'Customer'
        const customerPhone = order.shippingAddress?.phone || order.user?.phone || 'N/A'
        const address = `${order.shippingAddress?.address || ''}, ${order.shippingAddress?.city || ''}${order.shippingAddress?.pincode ? ` - ${order.shippingAddress.pincode}` : ''}`
        
        const itemsText = (order.items || []).map((i, idx) => 
            `${idx + 1}. *${i.name}* (Qty: ${i.qty || 1}) - ₹${Number(i.price * (i.qty || 1)).toLocaleString('en-IN')}`
        ).join('\n')

        const total = Number(order.totalAmount || 0).toLocaleString('en-IN')
        const method = order.paymentMethod || 'Cash on Delivery'

        const text = `🛒 *ORDER NOTIFICATION - Shree Jaiswal Furniture House*
━━━━━━━━━━━━━━━━━━━━
📦 *Order ID*: #${orderId}
📅 *Date*: ${new Date(order.createdAt || Date.now()).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}

👤 *Customer*: ${customerName}
📞 *Phone*: ${customerPhone}
📍 *Delivery Address*: ${address}

🛋️ *Items*:
${itemsText}

━━━━━━━━━━━━━━━━━━━━
💰 *Total Amount*: ₹${total}
💳 *Payment Mode*: ${method}
━━━━━━━━━━━━━━━━━━━━
👉 Store Owner (+91 9102163272), please confirm this order!`

        return `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(text)}`
    }

    // Fetch orders from API
    useEffect(() => {
        let isMounted = true
        const fetchOrders = async () => {
            try {
                const res = await API.get('/orders')
                if (isMounted) {
                    let list = Array.isArray(res.data) ? res.data : []
                    // If freshly placed order exists in state and not yet in list, put it first
                    if (successState?.order?._id) {
                        const exists = list.some(o => o._id === successState.order._id)
                        if (!exists) {
                            list = [successState.order, ...list]
                        }
                    }
                    setOrders(list)
                }
            } catch (err) {
                console.warn('Orders fetch error:', err)
                if (isMounted && successState?.order) {
                    setOrders([successState.order])
                }
            } finally {
                if (isMounted) setLoading(false)
            }
        }

        fetchOrders()
        return () => { isMounted = false }
    }, [successState])

    const recentOrder = successState?.order || (orders.length > 0 ? orders[0] : null)
    const activeOwnerWhatsAppUrl = successState?.ownerWhatsAppUrl || (recentOrder ? getOwnerWhatsAppLink(recentOrder) : `https://wa.me/${OWNER_WHATSAPP}`)

    return (
        <>
            <Navbar />
            <div className="orders-page" style={{ maxWidth: '960px', margin: '0 auto', padding: '30px 16px 80px' }}>
                
                {/* ── SUCCESS NOTIFICATION BANNER ────────────────────── */}
                {successState && (
                    <motion.div 
                        initial={{ opacity: 0, y: -20, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.4 }}
                        style={{
                            background: 'linear-gradient(135deg, #0f291e 0%, #174230 100%)',
                            borderRadius: '16px',
                            color: '#ffffff',
                            padding: '28px 24px',
                            marginBottom: '36px',
                            boxShadow: '0 20px 40px rgba(15, 41, 30, 0.25)',
                            border: '1px solid rgba(212, 175, 55, 0.35)',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '50%',
                                background: '#10b981',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '24px',
                                flexShrink: 0
                            }}>
                                ✓
                            </div>
                            <div>
                                <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1.5px', color: '#d4af37', fontWeight: 'bold' }}>
                                    Order Confirmed
                                </span>
                                <h2 style={{ margin: '2px 0 0', fontSize: '1.45rem', fontWeight: '700', color: '#ffffff' }}>
                                    Thank You! Your Furniture Order is Placed!
                                </h2>
                            </div>
                        </div>

                        {recentOrder && (
                            <p style={{ margin: '0 0 18px', fontSize: '0.95rem', color: '#cbd5e1' }}>
                                Order Reference: <strong style={{ color: '#f59e0b', letterSpacing: '0.5px' }}>#{String(recentOrder._id).slice(-8).toUpperCase()}</strong> • 
                                Total: <strong style={{ color: '#ffffff' }}>₹{Number(recentOrder.totalAmount || 0).toLocaleString('en-IN')}</strong>
                            </p>
                        )}

                        {/* Dual notification status cards */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                            gap: '14px',
                            margin: '18px 0 22px'
                        }}>
                            {/* Email notification status */}
                            <div style={{
                                background: 'rgba(255, 255, 255, 0.08)',
                                border: '1px solid rgba(255, 255, 255, 0.12)',
                                borderRadius: '12px',
                                padding: '14px 16px'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                                    <span style={{ fontSize: '18px' }}>📧</span>
                                    <strong style={{ fontSize: '0.9rem', color: '#38bdf8' }}>Email Notification Sent</strong>
                                </div>
                                <p style={{ margin: '0 0 4px', fontSize: '0.8rem', color: '#94a3b8' }}>
                                    Order details & customer address delivered to:
                                </p>
                                <code style={{
                                    fontSize: '0.8rem',
                                    background: 'rgba(0,0,0,0.3)',
                                    padding: '3px 8px',
                                    borderRadius: '6px',
                                    color: '#e2e8f0',
                                    wordBreak: 'break-all',
                                    display: 'inline-block'
                                }}>
                                    {STORE_EMAIL}
                                </code>
                            </div>

                            {/* WhatsApp notification status */}
                            <div style={{
                                background: 'rgba(37, 211, 102, 0.12)',
                                border: '1px solid rgba(37, 211, 102, 0.3)',
                                borderRadius: '12px',
                                padding: '14px 16px'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                                    <span style={{ fontSize: '18px' }}>📱</span>
                                    <strong style={{ fontSize: '0.9rem', color: '#4ade80' }}>Store Owner WhatsApp Ready</strong>
                                </div>
                                <p style={{ margin: '0 0 4px', fontSize: '0.8rem', color: '#cbd5e1' }}>
                                    Direct order alert formatted for shop owner:
                                </p>
                                <strong style={{ fontSize: '0.88rem', color: '#ffffff' }}>
                                    +91 9102163272 (Shree Jaiswal Furniture)
                                </strong>
                            </div>
                        </div>

                        {/* Direct WhatsApp Call to Action Button */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                            <a 
                                href={activeOwnerWhatsAppUrl}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                    background: '#25d366',
                                    color: '#ffffff',
                                    padding: '13px 24px',
                                    borderRadius: '8px',
                                    textDecoration: 'none',
                                    fontWeight: 'bold',
                                    fontSize: '0.95rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    boxShadow: '0 8px 20px rgba(37, 211, 102, 0.4)',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <span style={{ fontSize: '20px' }}>💬</span>
                                Send / Confirm Order on Owner's WhatsApp (+91 9102163272)
                            </a>
                            <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                                (Click if WhatsApp did not open automatically)
                            </span>
                        </div>
                    </motion.div>
                )}

                {/* ── MY ORDERS HEADER ───────────────────────────────── */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: '#0f291e' }}>
                            My Orders
                        </h2>
                        <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.9rem' }}>
                            Track real-time status and delivery for Shree Jaiswal Furniture House purchases
                        </p>
                    </div>
                    <Link to="/shop" style={{
                        color: '#b45309',
                        textDecoration: 'none',
                        fontWeight: '600',
                        fontSize: '0.9rem'
                    }}>
                        + Continue Shopping
                    </Link>
                </div>

                {/* Loading state */}
                {loading && (
                    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '12px' }}>⏳</div>
                        <p>Loading your orders...</p>
                    </div>
                )}

                {/* Empty orders */}
                {!loading && orders.length === 0 && (
                    <div className="empty-page" style={{ textAlign: 'center', padding: '60px 20px' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📦</div>
                        <h3 style={{ fontSize: '1.3rem', color: '#0f291e', marginBottom: '8px' }}>No orders placed yet</h3>
                        <p style={{ color: '#64748b', marginBottom: '20px' }}>
                            Explore our premium handcrafted beds, dining sets, and luxury sofas.
                        </p>
                        <Link to="/shop" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-block', padding: '12px 28px' }}>
                            Browse Furniture Collection
                        </Link>
                    </div>
                )}

                {/* Orders List */}
                {!loading && orders.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {orders.map((order, i) => {
                            const waUrl = getOwnerWhatsAppLink(order)
                            const orderIdDisplay = String(order._id || '').slice(-8).toUpperCase()
                            const orderDate = order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                            }) : 'Recent'

                            return (
                                <motion.div 
                                    key={order._id || i}
                                    className="order-card"
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.08 }}
                                    style={{
                                        background: '#ffffff',
                                        borderRadius: '14px',
                                        border: '1px solid #e2e8f0',
                                        padding: '22px',
                                        boxShadow: '0 4px 16px rgba(0,0,0,0.04)'
                                    }}
                                >
                                    {/* Order Card Header */}
                                    <div className="order-header" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
                                        <div>
                                            <p className="order-id" style={{ margin: 0, fontWeight: '700', fontSize: '1.05rem', color: '#0f291e' }}>
                                                Order #{orderIdDisplay}
                                            </p>
                                            <p className="order-date" style={{ margin: '4px 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                                                Placed on: {orderDate}
                                            </p>
                                            {order.shippingAddress?.name && (
                                                <p style={{ fontSize: '0.82rem', color: '#475569', margin: '4px 0 0' }}>
                                                    👤 {order.shippingAddress.name} ({order.shippingAddress.phone || 'Phone not set'})
                                                </p>
                                            )}
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <span 
                                                className="order-status" 
                                                style={{ 
                                                    background: statusColor[order.orderStatus] || '#f59e0b',
                                                    color: '#ffffff',
                                                    padding: '5px 12px',
                                                    borderRadius: '20px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: '700',
                                                    letterSpacing: '0.5px',
                                                    display: 'inline-block'
                                                }}
                                            >
                                                {(order.orderStatus || 'placed').toUpperCase()}
                                            </span>
                                            <p style={{ fontSize: '0.82rem', margin: '6px 0 0', color: '#64748b' }}>
                                                Payment: <strong style={{ color: order.paymentStatus === 'paid' ? '#10b981' : '#f59e0b' }}>
                                                    {order.paymentMethod || (order.paymentStatus === 'paid' ? 'Paid' : 'Pending')}
                                                </strong>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Live Delivery Tracker */}
                                    {order.orderStatus !== 'cancelled' && (
                                        <div style={{ margin: '18px 0 14px' }}>
                                            <TrackingBar status={order.orderStatus || 'placed'} />
                                        </div>
                                    )}

                                    {/* Ordered Items Preview */}
                                    <div className="order-items" style={{ margin: '16px 0', background: '#f8fafc', borderRadius: '10px', padding: '14px' }}>
                                        {(order.items || []).map((item, j) => (
                                            <div 
                                                key={j} 
                                                className="order-item-row"
                                                style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    padding: '6px 0',
                                                    fontSize: '0.9rem',
                                                    borderBottom: j < order.items.length - 1 ? '1px dashed #e2e8f0' : 'none'
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    {item.img && (
                                                        <img src={item.img} alt={item.name} style={{ width: '38px', height: '38px', objectFit: 'cover', borderRadius: '6px' }} />
                                                    )}
                                                    <div>
                                                        <strong style={{ color: '#1e293b' }}>{item.name}</strong>
                                                        <span style={{ color: '#64748b', fontSize: '0.8rem', marginLeft: '8px' }}>x{item.qty || 1}</span>
                                                    </div>
                                                </div>
                                                <span style={{ fontWeight: '600', color: '#0f291e' }}>
                                                    ₹{Number(item.price * (item.qty || 1)).toLocaleString('en-IN')}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Footer with Total and Action buttons */}
                                    <div className="order-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', paddingTop: '10px' }}>
                                        <div style={{ fontSize: '1.05rem', color: '#1e293b' }}>
                                            Total Amount: <strong style={{ color: '#b45309', fontSize: '1.2rem' }}>₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</strong>
                                        </div>

                                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                            <button 
                                                className="order-details-btn"
                                                onClick={() => setExpanded(expanded === order._id ? null : order._id)}
                                                style={{
                                                    background: 'none',
                                                    border: '1px solid #cbd5e1',
                                                    padding: '8px 14px',
                                                    borderRadius: '6px',
                                                    cursor: 'pointer',
                                                    fontSize: '0.82rem',
                                                    color: '#475569'
                                                }}
                                            >
                                                {expanded === order._id ? 'Hide Details ▲' : 'View Address ▼'}
                                            </button>

                                            <a 
                                                href={waUrl} 
                                                target="_blank" 
                                                rel="noreferrer"
                                                style={{
                                                    background: '#25d366',
                                                    color: '#ffffff',
                                                    padding: '8px 16px',
                                                    borderRadius: '6px',
                                                    textDecoration: 'none',
                                                    fontSize: '0.85rem',
                                                    fontWeight: '600',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px'
                                                }}
                                            >
                                                <span>💬</span> WhatsApp Owner (+91 9102163272)
                                            </a>
                                        </div>
                                    </div>

                                    {/* Expanded Shipping Details */}
                                    <AnimatePresence>
                                        {expanded === order._id && (
                                            <motion.div 
                                                className="order-expanded"
                                                initial={{ opacity: 0, height: 0 }} 
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                style={{
                                                    marginTop: '16px',
                                                    padding: '14px',
                                                    background: '#f1f5f9',
                                                    borderRadius: '8px',
                                                    fontSize: '0.85rem',
                                                    color: '#334155'
                                                }}
                                            >
                                                <p style={{ margin: '0 0 4px' }}>
                                                    <strong>Delivery Address:</strong> {order.shippingAddress?.address || 'N/A'}, {order.shippingAddress?.city || ''} {order.shippingAddress?.pincode ? `(${order.shippingAddress.pincode})` : ''}, {order.shippingAddress?.state || 'Bihar'}
                                                </p>
                                                <p style={{ margin: '0 0 4px' }}>
                                                    <strong>Payment Mode:</strong> {order.paymentMethod || 'Cash on Delivery'}
                                                </p>
                                                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>
                                                    📧 Owner notification email: <strong>{STORE_EMAIL}</strong>
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            )
                        })}
                    </div>
                )}
            </div>
            <ScrollToTop />
        </>
    )
}
