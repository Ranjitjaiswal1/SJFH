import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import WhatsAppButton from '../components/WhatsappButton'
import ScrollToTop from '../components/ScrollToTop'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import Recommendations from '../components/Recommendations'
import API from '../api'
import FALLBACK_PRODUCTS from '../data/fallbackProducts'

const PINCODES = { '845303': 'Ghorasahan', '845304': 'Motihari', '845401': 'Raxaul', '800001': 'Patna' }

const EMI_PLANS = [
    { months: 3, rate: 0 },
    { months: 6, rate: 1 },
    { months: 12, rate: 1.5 },
]

function StarRating({ rating, size = '1rem' }) {
    return (
        <div className="star-rating" style={{ fontSize: size }}>
            {[1,2,3,4,5].map(s => (
                <span key={s} className={s <= Math.floor(rating) ? 'star filled' : s - 0.5 <= rating ? 'star half' : 'star'}>★</span>
            ))}
            <span className="rating-num">{rating}</span>
        </div>
    )
}

export default function ProductDetailPage() {
    const { id } = useParams()
    const location = useLocation()
    const navigate = useNavigate()
    const [fetchedProduct, setFetchedProduct] = useState(null)
    const [loading, setLoading] = useState(!location.state?.product)
    
    const { addToCart } = useCart()
    const { toggle, isWishlisted } = useWishlist()

    const [activeImg, setActiveImg] = useState(0)
    const [pincode, setPincode] = useState('')
    const [deliveryInfo, setDeliveryInfo] = useState(null)
    const [showEMI, setShowEMI] = useState(false)
    const [qty, setQty] = useState(1)
    const [toast, setToast] = useState('')
    const [zoom, setZoom] = useState(false)

    useEffect(() => {
        if (!location.state?.product && id) {
            setLoading(true)
            API.get(`/products/${id}`)
                .then(res => setFetchedProduct(res.data))
                .catch(() => {
                    API.get('/products')
                        .then(res => {
                            const found = res.data.find(p => p._id === id || p.id === id)
                            if (found) setFetchedProduct(found)
                            else {
                                const fallbackFound = (FALLBACK_PRODUCTS || []).find(p => p._id === id || p.id === id)
                                if (fallbackFound) setFetchedProduct(fallbackFound)
                            }
                        })
                        .catch(() => {
                            const fallbackFound = (FALLBACK_PRODUCTS || []).find(p => p._id === id || p.id === id)
                            if (fallbackFound) setFetchedProduct(fallbackFound)
                        })
                })
                .finally(() => setLoading(false))
        }
    }, [id, location.state])

    const product = location.state?.product || fetchedProduct

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="page-wrapper empty-page" style={{ padding: "120px 20px", textAlign: "center" }}>
                    <div className="loading-spinner" />
                    <p style={{ marginTop: "16px", color: "#888" }}>Loading product details...</p>
                </div>
            </>
        )
    }

    if (!product) return (
        <>
            <Navbar />
            <div className="empty-page" style={{ padding: "120px 20px", textAlign: "center" }}>
                <h2>Product not found</h2>
                <p style={{ color: "#777", marginBottom: "20px" }}>The requested item might have been moved or is currently unavailable.</p>
                <button className="btn-primary" onClick={() => navigate('/shop')}>Browse Furniture Shop</button>
            </div>
        </>
    )

    const images = product.images?.length ? product.images : [product.img]

    const checkPincode = () => {
        const clean = (pincode || '').trim()
        if (clean.length !== 6 || !/^\d{6}$/.test(clean)) {
            setDeliveryInfo({ available: false, message: 'Please enter a valid 6-digit pincode.' })
            return
        }
        const area = PINCODES[clean]
        if (clean === '845303') {
            setDeliveryInfo({ available: true, area: 'Ghorasahan & Nearby (Within 50 KM)', days: '1-2', note: '🎉 100% FREE Delivery' })
        } else if (area) {
            setDeliveryInfo({ available: true, area: `${area} (Bihar)`, days: '2-4', note: 'All Over India Delivery Available' })
        } else {
            setDeliveryInfo({ available: true, area: 'Your Location (Pan-India)', days: '5-7', note: 'All Over India Delivery Available' })
        }
    }

    const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500) }

    const handleAddToCart = () => {
        for (let i = 0; i < qty; i++) addToCart({ ...product, images })
        showToast(`✅ ${product.name} (×${qty}) added to cart!`)
    }

    const handleBuyNow = () => {
        addToCart({ ...product, images })
        navigate('/checkout')
    }

    const emiAmount = (months, rate) => {
        const total = product.price * (1 + (rate * months) / 100)
        return Math.round(total / months)
    }

    return (
        <>
            <Navbar />
            <div className="page-wrapper">
                <div className="product-detail-page">
                    {/* Breadcrumb */}
                    <div className="breadcrumb">
                        <Link to="/">Home</Link> › <Link to="/shop">Shop</Link> › <span>{product.name}</span>
                    </div>

                    <div className="pd-inner">
                        {/* Left: Images */}
                        <div className="pd-images">
                            <div className="pd-thumbnails">
                                {images.map((img, i) => (
                                    <motion.div key={i}
                                        className={`pd-thumb ${activeImg === i ? 'active' : ''}`}
                                        onClick={() => setActiveImg(i)}
                                        whileHover={{ scale: 1.05 }}>
                                        <img
                                            src={img}
                                            alt={`${product.name} ${i+1}`}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&q=80';
                                            }}
                                        />
                                    </motion.div>
                                ))}
                            </div>
                            <div className="pd-main-img" onClick={() => setZoom(true)}>
                                <motion.img
                                    key={activeImg}
                                    src={images[activeImg]}
                                    alt={product.name}
                                    className="kanha-card-main-img"
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                    transition={{ duration: 0.3 }}
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1000&q=80';
                                    }}
                                />
                                <div className="kanha-watermark">
                                    <img src="/ig_profile_logo.jpg" alt="" className="kanha-watermark-logo" />
                                    <span>SHREE JAISWAL FURNITURE HOUSE</span>
                                </div>
                                <span className="zoom-hint">🔍 Click to zoom</span>
                                <motion.button
                                    className={`wishlist-btn ${isWishlisted(product._id) ? 'wishlisted' : ''}`}
                                    onClick={(e) => { e.stopPropagation(); toggle(product) }}
                                    whileHover={{ scale: 1.2 }}>
                                    {isWishlisted(product._id) ? '❤️' : '🤍'}
                                </motion.button>
                            </div>

                            {/* Action buttons below image */}
                            <div className="pd-action-row">
                                <motion.button className="btn-addcart pd-btn"
                                    onClick={handleAddToCart} disabled={product.stock === 0}
                                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                                    🛒 Add to Cart
                                </motion.button>
                                <motion.button className="pd-buynow-btn pd-btn"
                                    onClick={handleBuyNow} disabled={product.stock === 0}
                                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                                    ⚡ Buy Now
                                </motion.button>
                            </div>
                        </div>

                        {/* Right: Info */}
                        <div className="pd-info">
                            <span className="pd-category">{product.category}</span>
                            <h1 className="pd-title">{product.name}</h1>

                            <div className="pd-rating-row">
                                <StarRating rating={product.rating || 4.5} size="1.1rem" />
                                <span className="pd-reviews">{product.reviews || 0} verified reviews</span>
                            </div>

                            <div className="pd-price-section">
                                <span className="pd-price">₹{product.price?.toLocaleString('en-IN')}</span>
                                {product.originalPrice && (
                                    <>
                                        <span className="pd-original">₹{product.originalPrice?.toLocaleString('en-IN')}</span>
                                        <span className="pd-discount-badge">
                                            {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                                        </span>
                                    </>
                                )}
                            </div>

                            <p className="pd-desc">{product.desc || product.description || "Crafted with highest grade MDF materials, precision joinery and elegant polish for ultimate durability."}</p>

                            {/* Stock */}
                            <div className="pd-stock">
                                {product.stock === 0 ? (
                                    <span className="stock-out">❌ Out of Stock</span>
                                ) : product.stock <= 3 ? (
                                    <span className="stock-low">⚠️ Only {product.stock} left in stock!</span>
                                ) : (
                                    <span className="stock-in">✅ In Stock — Ready to Dispatch</span>
                                )}
                            </div>

                            {/* Qty */}
                            {product.stock > 0 && (
                                <div className="pd-qty">
                                    <label>Quantity:</label>
                                    <div className="qty-control">
                                        <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                                        <span>{qty}</span>
                                        <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
                                    </div>
                                </div>
                            )}

                            {/* Delivery checker */}
                            <div className="pd-delivery-check">
                                <h4>🚚 Check Delivery & Assembly (All Over India)</h4>
                                <div className="pincode-row">
                                    <input type="text" placeholder="Enter 6-digit Pincode" maxLength={6}
                                        value={pincode} onChange={e => setPincode(e.target.value)} />
                                    <button onClick={checkPincode}>Check Pincode</button>
                                </div>
                                {deliveryInfo && (
                                    <motion.p className={`delivery-result ${deliveryInfo.available ? 'available' : 'unavailable'}`}
                                        initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                                        {deliveryInfo.available
                                            ? `✅ Delivery available in ${deliveryInfo.area} in ${deliveryInfo.days} days! (${deliveryInfo.note})`
                                            : `❌ ${deliveryInfo.message || 'Delivery not available to this pincode. Contact us on WhatsApp for special courier delivery.'}`}
                                    </motion.p>
                                )}
                            </div>

                            {/* EMI */}
                            <div className="pd-emi">
                                <button className="emi-toggle" onClick={() => setShowEMI(!showEMI)}>
                                    💳 Easy Monthly EMI Options {showEMI ? '▲' : '▼'}
                                </button>
                                <AnimatePresence>
                                    {showEMI && (
                                        <motion.div className="emi-table"
                                            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}>
                                            {EMI_PLANS.map(plan => (
                                                <div key={plan.months} className="emi-row">
                                                    <span>{plan.months} months</span>
                                                    <span>₹{emiAmount(plan.months, plan.rate).toLocaleString('en-IN')}/month</span>
                                                    <span className="emi-tag">{plan.rate === 0 ? 'No Cost EMI' : `${plan.rate}% interest`}</span>
                                                </div>
                                            ))}
                                            <p className="emi-note">* EMI available on credit/debit card and UPI at checkout</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Highlights */}
                            <div className="pd-highlights">
                                <h4>Why Choose Shree Jaiswal Furniture House:</h4>
                                <ul>
                                    <li>🛡️ 5-Year Termite & Moisture Proof Warranty</li>
                                    <li>🔨 Free Professional Assembly & Installation</li>
                                    <li>📐 100% Customization to your room sizes</li>
                                    <li>🏭 Direct Factory Pricing with No Middleman Cut</li>
                                    <li>📞 Lifetime Local Customer Support</li>
                                </ul>
                            </div>

                            {/* WhatsApp */}
                            <a href={`https://wa.me/919102163272?text=Hello%20Shree%20Jaiswal%20Furniture%20House,%20I%20want%20to%20order%20${encodeURIComponent(product.name)}%20(₹${product.price?.toLocaleString('en-IN')})`}
                                className="btn-whatsapp pd-wa-btn" target="_blank" rel="noreferrer">
                                💬 Quick Order via WhatsApp
                            </a>
                        </div>
                    </div>
                </div>

                {/* Recommendations */}
                <Recommendations
                    currentId={product._id}
                    category={product.category}
                    title="You May Also Like"
                />
            </div>

            {/* Zoom Modal */}
            <AnimatePresence>
                {zoom && (
                    <motion.div className="lightbox-overlay"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={() => setZoom(false)}>
                        <div style={{ position: 'relative', display: 'inline-flex', justifyContent: 'center' }} onClick={e => e.stopPropagation()}>
                            <motion.img src={images[activeImg]} alt={product.name}
                                className="lightbox-full-img"
                                initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }} />
                            <div className="kanha-watermark" style={{ bottom: '16px', right: '16px' }}>
                                <img src="/ig_profile_logo.jpg" alt="" className="kanha-watermark-logo" />
                                <span>SHREE JAISWAL FURNITURE HOUSE</span>
                            </div>
                        </div>
                        <button className="lightbox-close" onClick={() => setZoom(false)}>✕</button>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {toast && (
                    <motion.div className="toast"
                        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 40 }}>
                        {toast}
                    </motion.div>
                )}
            </AnimatePresence>

            <WhatsAppButton />
            <ScrollToTop />
        </>
    )
}
