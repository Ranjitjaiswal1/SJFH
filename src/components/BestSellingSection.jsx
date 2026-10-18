import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useNavigate } from "react-router-dom"
import { useWishlist } from "../context/WishlistContext"
import { useCart } from "../context/CartContext"
import API from "../api"
import FALLBACK_PRODUCTS from "../data/fallbackProducts"

const TABS = [
    { id: "All", label: "All Furniture" },
    { id: "Mandir", label: "Pooja Mandir" },
    { id: "Chair", label: "Chairs" },
    { id: "Sofa", label: "Living Sofas" },
    { id: "Bed", label: "Luxury Beds" },
    { id: "Dining", label: "Dining Sets" },
    { id: "Dressing", label: "Dressing Tables" },
]

export default function BestSellingSection() {
    const [products, setProducts] = useState(FALLBACK_PRODUCTS || [])
    const [tab, setTab] = useState("All")
    const [loading, setLoading] = useState(true)
    const [toast, setToast] = useState("")
    const { toggle, isWishlisted } = useWishlist()
    const { addToCart } = useCart()
    const navigate = useNavigate()

    const showToast = (msg) => {
        setToast(msg)
        setTimeout(() => setToast(""), 2200)
    }

    useEffect(() => {
        let mounted = true
        async function fetchProducts() {
            try {
                const res = await API.get("/products")
                if (mounted && res && res.data && Array.isArray(res.data) && res.data.length > 0) {
                    setProducts(res.data)
                }
            } catch (err) {
                console.warn("Failed to fetch products, using fallback data:", err)
            } finally {
                if (mounted) setLoading(false)
            }
        }
        fetchProducts()
        return () => { mounted = false }
    }, [])

    const safeProducts = Array.isArray(products) && products.length > 0 ? products : (FALLBACK_PRODUCTS || [])

    const filteredByCategory = tab === "All"
        ? safeProducts
        : safeProducts.filter(p => {
            const cat = (p.category || "").toLowerCase()
            const target = tab.toLowerCase()
            if (target === "chair") return cat === "chair" || cat === "office"
            return cat === target
        })

    // Always ensure full 4-column rows (4 or 8 items) so cards always span 100% across the container with zero gaps
    let filtered = Array.isArray(filteredByCategory) ? filteredByCategory.slice(0, 8) : []
    if (filtered.length > 0 && filtered.length % 4 !== 0) {
        const others = safeProducts.filter(p => !filtered.some(f => f._id === p._id))
        const needed = 4 - (filtered.length % 4)
        filtered = [...filtered, ...others.slice(0, needed)]
    }

    const handleWhatsApp = (e, p) => {
        e.stopPropagation()
        const text = `Hi Shree Jaiswal Furniture House! I am interested in "${p.name}" (Price: ₹${Number(p.price).toLocaleString('en-IN')}). Could you please share more pictures, delivery details, and best discount?\n\nProduct Link: ${window.location.origin}/product/${p._id}`
        window.open(`https://wa.me/919102163272?text=${encodeURIComponent(text)}`, "_blank")
    }

    return (
        <section className="kanha-shop-by-cat-section">
            <div className="kanha-container">
                {/* Section Header */}
                <div className="kanha-cat-header-wrap text-center">
                    <h2 className="kanha-cat-section-title">Shop by Category</h2>

                    {/* Capsule Filter Tabs */}
                    <div className="kanha-capsule-nav">
                        {TABS.map(t => (
                            <button
                                key={t.id}
                                className={`kanha-capsule-pill ${tab === t.id ? "active" : ""}`}
                                onClick={() => setTab(t.id)}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Toast Notification */}
                <AnimatePresence>
                    {toast && (
                        <motion.div
                            className="kanha-toast"
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            {toast}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Products Grid: 2 columns on mobile, 4 on desktop (Full Span) */}
                {loading ? (
                    <div className="kanha-shelf-grid">
                        {[1, 2, 3, 4].map(n => (
                            <div key={n} className="kanha-skeleton-card" style={{ height: "360px" }} />
                        ))}
                    </div>
                ) : (
                    <motion.div layout className="kanha-shelf-grid">
                        <AnimatePresence>
                            {(Array.isArray(filtered) ? filtered : []).map(p => {
                                const orig = p.originalPrice || Math.round(Number(p.price) * 1.25)
                                const discountPct = orig > p.price ? Math.round(((orig - p.price) / orig) * 100) : 25
                                const savings = Math.max(0, orig - p.price)
                                const isLiked = isWishlisted && isWishlisted(p._id)
                                const emiAmount = Math.round(Number(p.price) / 12)

                                return (
                                    <motion.div
                                        key={p._id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.96 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.96 }}
                                        transition={{ duration: 0.22 }}
                                        className="kanha-shelf-card"
                                        onClick={() => navigate(`/product/${p._id}`, { state: { product: p } })}
                                    >
                                        {/* Product Image Box */}
                                        <div className="kanha-shelf-img-box">
                                            <img
                                                src={p.img || (p.images && p.images[0]) || "/bannner.jpeg"}
                                                alt={p.name}
                                                className="kanha-card-main-img"
                                                loading="lazy"
                                                onError={(e) => {
                                                    e.currentTarget.onerror = null;
                                                    e.currentTarget.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80';
                                                }}
                                            />
                                            <div className="kanha-watermark">
                                                <img src="/ig_profile_logo.jpg" alt="" className="kanha-watermark-logo" />
                                                <span>SHREE JAISWAL FURNITURE HOUSE</span>
                                            </div>

                                            {/* Badges on Image */}
                                            <div className="kanha-img-badges-wrap">
                                                {discountPct > 0 && (
                                                    <span className="kanha-discount-pill">
                                                        {discountPct}% OFF
                                                    </span>
                                                )}
                                                {(p.isTrending || p.isFeatured) && (
                                                    <span className="kanha-trending-pill">
                                                        🔥 Trending
                                                    </span>
                                                )}
                                            </div>

                                            {/* In Stock Tag */}
                                            <div className="kanha-img-stock-tag">
                                                <span className="stock-dot"></span>
                                                <span>In Stock • Fast Delivery</span>
                                            </div>

                                            {/* Wishlist Button */}
                                            <button
                                                className={`kanha-shelf-wish-btn ${isLiked ? "active" : ""}`}
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    if (toggle) toggle(p)
                                                    showToast(isLiked ? "Removed from wishlist" : "Added to wishlist ❤️")
                                                }}
                                                aria-label="Add to wishlist"
                                            >
                                                {isLiked ? "❤️" : "🤍"}
                                            </button>
                                        </div>

                                        {/* Product Details - Richly Packed */}
                                        <div className="kanha-shelf-card-body">
                                            {/* Category & Rating Row */}
                                            <div className="kanha-card-meta-row">
                                                <span className="kanha-meta-cat">
                                                    {p.category || "Furniture"}
                                                </span>
                                                <span className="kanha-meta-rating">
                                                    <span className="star">★</span> {p.rating || 4.8}
                                                    <span className="kanha-meta-rev">({p.reviews || 42})</span>
                                                </span>
                                            </div>

                                            {/* Product Title */}
                                            <h3 className="kanha-shelf-prod-title" title={p.name}>
                                                {p.name}
                                            </h3>

                                            {/* Subtitle / Description */}
                                            <p className="kanha-shelf-prod-sub">
                                                {p.desc ? p.desc.slice(0, 52) + "..." : "Premium seasoned MDF wood craftsmanship"}
                                            </p>

                                            {/* Feature Chips */}
                                            <div className="kanha-card-tags-wrap">
                                                <span className="kanha-feature-chip">🪵 Premium MDF</span>

                                                <span className="kanha-feature-chip">✨ High Gloss</span>
                                            </div>

                                            {/* Price Row with Savings */}
                                            <div className="kanha-shelf-price-row">
                                                <div className="kanha-price-group">
                                                    <span className="kanha-shelf-price">
                                                        ₹{Number(p.price).toLocaleString("en-IN")}
                                                    </span>
                                                    {orig > p.price && (
                                                        <span className="kanha-shelf-oprice">
                                                            ₹{Number(orig).toLocaleString("en-IN")}
                                                        </span>
                                                    )}
                                                </div>
                                                {savings > 0 && (
                                                    <span className="kanha-save-badge">
                                                        Save ₹{Number(savings).toLocaleString("en-IN")}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Delivery & EMI Info Strip */}
                                            <div className="kanha-card-perks-row">
                                                <span className="perk-text">🚚 <strong>Free Delivery</strong> (Bihar)</span>
                                                <span className="perk-dot">•</span>
                                                <span className="perk-text">EMI ₹{emiAmount.toLocaleString("en-IN")}/mo</span>
                                            </div>

                                            {/* Dual Action Buttons */}
                                            <div className="kanha-card-actions-row">
                                                <button
                                                    type="button"
                                                    className="kanha-card-cart-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        if (addToCart) addToCart(p, 1)
                                                        showToast(`Added "${p.name}" to cart! 🛒`)
                                                    }}
                                                >
                                                    🛒 Add to Cart
                                                </button>
                                                <button
                                                    type="button"
                                                    className="kanha-shelf-wa-btn"
                                                    onClick={(e) => handleWhatsApp(e, p)}
                                                >
                                                    <span className="wa-icon">💬</span>
                                                    <span>WhatsApp</span>
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                )
                            })}
                        </AnimatePresence>
                    </motion.div>
                )}

                {/* Bottom View All CTA */}
                <div className="kanha-cat-bottom-cta text-center">
                    <button
                        className="kanha-cat-view-all-btn"
                        onClick={() => navigate("/shop")}
                    >
                        View all <span className="arrow">→</span>
                    </button>
                </div>
            </div>
        </section>
    )
}
