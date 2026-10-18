import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import WhatsAppButton from '../components/WhatsappButton'
import ScrollToTop from '../components/ScrollToTop'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import API from '../api'
import FALLBACK_PRODUCTS from '../data/fallbackProducts'

const categories = ["All", "Combo", "Mandir", "Chair", "Bed", "Sofa", "Dining", "Almirah", "Dressing", "Office"]

function Stars({ rating }) {
    return (
        <div className="star-rating">
            {[1,2,3,4,5].map(s => (
                <span key={s} className={s <= Math.floor(rating) ? "star filled" : "star"}>★</span>
            ))}
            <span className="rating-num">{rating}</span>
        </div>
    )
}

export default function ShopPage() {
    const [searchParams] = useSearchParams()
    const [category, setCategory] = useState(searchParams.get("category") || "All")
    const [sort, setSort] = useState("default")
    const [priceRange, setPriceRange] = useState(80000)
    const [minRating, setMinRating] = useState(0)
    const [search, setSearch] = useState(searchParams.get("search") || searchParams.get("q") || "")
    const [toast, setToast] = useState("")
    const { addToCart } = useCart()
    const { toggle, isWishlisted } = useWishlist()
    const navigate = useNavigate()

    const [products, setProducts] = useState(FALLBACK_PRODUCTS || [])

    useEffect(() => {
        const q = searchParams.get("search") || searchParams.get("q")
        if (q !== null) setSearch(q)
        const cat = searchParams.get("category")
        if (cat !== null) setCategory(cat)
    }, [searchParams])

    useEffect(() => {
        let isMounted = true
        API.get('/products')
            .then(res => {
                if (isMounted && Array.isArray(res.data) && res.data.length > 0) {
                    setProducts(res.data)
                }
            })
            .catch(err => {
                console.error('Using fallback products data', err)
            })
        return () => { isMounted = false }
    }, [])

    let filtered = products.filter(p => {
        const cat = (p.category || '').toLowerCase()
        const selectedCat = category.toLowerCase()
        const matchCat = category === "All" ||
            cat === selectedCat ||
            (selectedCat === "chair" && (cat === "chair" || cat === "office")) ||
            (selectedCat === "office" && (cat === "office" || cat === "chair"))
        const matchPrice = (p.price || 0) <= priceRange
        const q = search.trim().toLowerCase()
        const matchSearch = !q ||
            (p.name && p.name.toLowerCase().includes(q)) ||
            (p.category && p.category.toLowerCase().includes(q)) ||
            (p.desc && p.desc.toLowerCase().includes(q))
        const matchRating = (p.rating || 0) >= minRating
        return matchCat && matchPrice && matchSearch && matchRating
    })

    if (sort === "price-low") filtered = [...filtered].sort((a, b) => a.price - b.price)
    else if (sort === "price-high") filtered = [...filtered].sort((a, b) => b.price - a.price)
    else if (sort === "rating") filtered = [...filtered].sort((a, b) => b.rating - a.rating)
    else if (sort === "discount") filtered = [...filtered].sort((a, b) => (b.originalPrice - b.price) - (a.originalPrice - a.price))

    const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2500) }

    const handleAdd = (p) => {
        if (p.stock === 0) return
        addToCart({ ...p, images: [p.img] })
        showToast(`✅ ${p.name} added to cart!`)
    }

    return (
        <>
            <Navbar />
            <div className="page-wrapper">
                <div className="shop-page">
                    {/* Sidebar */}
                    <aside className="shop-sidebar">
                        <h3>Filters</h3>

                        <div className="filter-group">
                            <h4>Category</h4>
                            {categories.map(cat => (
                                <label key={cat} className="filter-radio">
                                    <input type="radio" name="category" checked={category === cat}
                                        onChange={() => setCategory(cat)} />
                                    {cat}
                                </label>
                            ))}
                        </div>

                        <div className="filter-group">
                            <h4>Price Range</h4>
                            <input type="range" min={5000} max={80000} step={1000}
                                value={priceRange} onChange={e => setPriceRange(Number(e.target.value))}
                                className="price-slider" />
                            <div className="price-range-labels">
                                <span>₹5,000</span>
                                <span className="price-val">₹{priceRange.toLocaleString()}</span>
                            </div>
                        </div>

                        <div className="filter-group">
                            <h4>Rating</h4>
                            {[4, 3, 2].map(r => (
                                <label key={r} className="filter-radio">
                                    <input type="radio" name="rating"
                                        checked={minRating === r}
                                        onChange={() => setMinRating(r)} />
                                    {'★'.repeat(r)} & above
                                </label>
                            ))}
                            {minRating > 0 && (
                                <label className="filter-radio">
                                    <input type="radio" name="rating"
                                        checked={minRating === 0}
                                        onChange={() => setMinRating(0)} />
                                    All Ratings
                                </label>
                            )}
                        </div>

                        <button className="clear-filters-btn" onClick={() => { setCategory("All"); setPriceRange(35000); setSearch(""); setMinRating(0) }}>
                            Clear All Filters
                        </button>
                    </aside>

                    {/* Main */}
                    <div className="shop-main">
                        {/* Top bar */}
                        <div className="shop-topbar">
                            <div className="shop-search">
                                <span>🔍</span>
                                <input type="text" placeholder="Search products..."
                                    value={search} onChange={e => setSearch(e.target.value)} />
                            </div>
                            <div className="shop-sort">
                                <span>Sort by:</span>
                                <select value={sort} onChange={e => setSort(e.target.value)}>
                                    <option value="default">Featured</option>
                                    <option value="price-low">Price: Low to High</option>
                                    <option value="price-high">Price: High to Low</option>
                                    <option value="rating">Top Rated</option>
                                    <option value="discount">Best Discount</option>
                                </select>
                            </div>
                        </div>

                        <p className="results-count">{filtered.length} products found</p>

                        <div className="shop-grid">
                            <AnimatePresence>
                                {filtered.map((p, i) => (
                                    <motion.div key={p._id} className="shop-card"
                                        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }} transition={{ delay: i * 0.06 }}
                                        whileHover={{ y: -4, boxShadow: "0 12px 30px rgba(0,0,0,0.12)" }}>

                                        <div className="shop-card-img" onClick={() => navigate(`/product/${p._id}`, { state: { product: p } })}>
                                            <img
                                                src={p.img || (p.images && p.images[0]) || '/ig_profile_logo.jpg'}
                                                alt={p.name}
                                                className="kanha-card-main-img"
                                                onError={(e) => {
                                                    e.currentTarget.onerror = null;
                                                    e.currentTarget.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80';
                                                }}
                                            />
                                            <div className="kanha-watermark">
                                                <img src="/ig_profile_logo.jpg" alt="" className="kanha-watermark-logo" />
                                                <span>SHREE JAISWAL FURNITURE HOUSE</span>
                                            </div>
                                            {p.stock === 0 && <span className="out-of-stock-badge">Out of Stock</span>}
                                            {p.stock > 0 && p.stock <= 3 && <span className="low-stock-badge">Only {p.stock} left!</span>}
                                            {p.originalPrice && (
                                                <span className="discount-badge-img">
                                                    {Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)}% OFF
                                                </span>
                                            )}
                                        </div>

                                        <motion.button className={`wl-heart ${isWishlisted(p._id) ? "active" : ""}`}
                                            onClick={() => { toggle(p); showToast(isWishlisted(p._id) ? "💔 Removed from wishlist" : "❤️ Added to wishlist") }}
                                            whileHover={{ scale: 1.2 }}>
                                            {isWishlisted(p._id) ? "❤️" : "🤍"}
                                        </motion.button>

                                        <div className="shop-card-info">
                                            <span className="shop-cat-tag">{p.category}</span>
                                            <h4 onClick={() => navigate(`/product/${p._id}`, { state: { product: p } })}>{p.name}</h4>
                                            <Stars rating={p.rating} />
                                            <p className="shop-desc">{p.desc}</p>
                                            <div className="shop-price-row">
                                                <span className="shop-price">₹{p.price.toLocaleString()}</span>
                                                {p.originalPrice && <span className="shop-original">₹{p.originalPrice.toLocaleString()}</span>}
                                            </div>
                                            <p className="delivery-info">🚚 {p.delivery} delivery</p>
                                            <div className="shop-card-actions">
                                                <motion.button className={`btn-addcart ${p.stock === 0 ? "disabled" : ""}`}
                                                    onClick={() => handleAdd(p)} disabled={p.stock === 0}
                                                    whileHover={p.stock > 0 ? { scale: 1.04 } : {}}
                                                    whileTap={p.stock > 0 ? { scale: 0.96 } : {}}>
                                                    {p.stock === 0 ? "Out of Stock" : "🛒 Add to Cart"}
                                                </motion.button>
                                                <motion.button className="buy-now-btn"
                                                    onClick={() => { addToCart({ ...p, images: [p.img] }); navigate('/checkout') }}
                                                    disabled={p.stock === 0}
                                                    whileHover={{ scale: 1.04 }}>
                                                    ⚡ Buy Now
                                                </motion.button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {filtered.length === 0 && (
                                <div className="no-results">
                                    <p>😕 No products match your filters</p>
                                    <button onClick={() => { setCategory("All"); setPriceRange(35000); setSearch(""); setMinRating(0) }}>
                                        Reset Filters
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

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
