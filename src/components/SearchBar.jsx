import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import API from '../api'
import FALLBACK_PRODUCTS from '../data/fallbackProducts'

export default function SearchBar() {
    const [query, setQuery] = useState('')
    const [open, setOpen] = useState(false)
    const [products, setProducts] = useState(FALLBACK_PRODUCTS || [])
    const ref = useRef(null)
    const inputRef = useRef(null)
    const navigate = useNavigate()

    useEffect(() => {
        let isMounted = true
        API.get('/products')
            .then(res => {
                if (isMounted && Array.isArray(res.data) && res.data.length > 0) {
                    setProducts(res.data)
                }
            })
            .catch(() => {
                // Keep FALLBACK_PRODUCTS
            })
        return () => { isMounted = false }
    }, [])

    const cleanQuery = query.trim().toLowerCase()
    
    // Check if user is searching for Shree Jaiswal Furniture House or brand keywords
    const BRAND_KEYS = [
        'shree', 'jaiswal', 'furniture house', 'sjfh', 'shree jaiswal',
        'jaiswal furniture', 'shree jaiswal furniture', 'shree jaiswal furniture house',
        'ghorasahan', 'bihar furniture', 'official', 'showroom'
    ]
    const isBrandQuery = cleanQuery.length >= 2 && BRAND_KEYS.some(k => cleanQuery.includes(k) || k.includes(cleanQuery))

    // Direct product matching
    let matched = cleanQuery.length >= 1
        ? products.filter(p => {
            const name = (p.name || '').toLowerCase()
            const cat = (p.category || '').toLowerCase()
            const desc = (p.desc || '').toLowerCase()
            return name.includes(cleanQuery) || cat.includes(cleanQuery) || desc.includes(cleanQuery)
          })
        : []

    // If searching for brand, ensure top signature collection is shown
    if (isBrandQuery && matched.length === 0) {
        matched = products.filter(p => p.isFeatured || p.isTrending || (p.rating || 0) >= 4.5).slice(0, 6)
        if (matched.length === 0) matched = products.slice(0, 6)
    }

    const results = matched.slice(0, 8)

    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false)
            }
        }
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setOpen(false)
        }
        document.addEventListener('mousedown', handler)
        document.addEventListener('keydown', handleKeyDown)
        return () => {
            document.removeEventListener('mousedown', handler)
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [])

    const handleSelect = (product) => {
        setQuery('')
        setOpen(false)
        const pid = product._id || product.id
        navigate(`/product/${pid}`, { state: { product } })
    }

    const handleSubmit = (e) => {
        if (e) e.preventDefault()
        const trimmed = query.trim()
        if (!trimmed) return
        setOpen(false)
        if (inputRef.current) inputRef.current.blur()
        navigate(`/shop?search=${encodeURIComponent(trimmed)}`)
    }

    return (
        <div className="search-wrap" ref={ref}>
            <form className="search-input-wrap" onSubmit={handleSubmit} role="search">
                <img
                    src="/ig_profile_logo.jpg"
                    alt="Shree Jaiswal Furniture House Logo"
                    className="search-bar-logo"
                    title="Shree Jaiswal Furniture House"
                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                />

                <button
                    type="submit"
                    className="search-icon search-icon-btn"
                    title="Search"
                    aria-label="Search"
                >
                    🔍
                </button>

                <input
                    ref={inputRef}
                    type="text"
                    placeholder="Search furniture (Beds, Sofas, Almirah)..."
                    value={query}
                    onChange={e => { setQuery(e.target.value); setOpen(true) }}
                    onFocus={() => { if (query.trim().length >= 1) setOpen(true) }}
                    className="search-input"
                    aria-label="Search furniture"
                />

                {query && (
                    <button
                        type="button"
                        className="search-clear"
                        onClick={() => { setQuery(''); setOpen(false); inputRef.current?.focus() }}
                        aria-label="Clear search"
                    >
                        ✕
                    </button>
                )}
            </form>

            <AnimatePresence>
                {open && (isBrandQuery || results.length > 0) && (
                    <motion.div
                        className="search-dropdown"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.15 }}
                    >
                        {/* Official Brand Spotlight Card */}
                        {isBrandQuery && (
                            <div
                                className="search-brand-spotlight"
                                onClick={() => { setOpen(false); navigate('/') }}
                            >
                                <div className="search-brand-header">
                                    <img
                                        src="/ig_profile_logo.jpg"
                                        alt="Shree Jaiswal Furniture House"
                                        className="search-brand-logo-img"
                                    />
                                    <div className="search-brand-info">
                                        <div className="search-brand-title">
                                            <span>Shree Jaiswal Furniture House</span>
                                            <span className="search-brand-badge">✓ Official Store</span>
                                        </div>
                                        <p className="search-brand-desc">
                                            📍 Main Road, Ghorasahan, Motihari, Bihar · Bihar's #1 Handcrafted Solid Wood Furniture Brand
                                        </p>
                                    </div>
                                </div>
                                <div className="search-brand-actions" onClick={(e) => e.stopPropagation()}>
                                    <button
                                        type="button"
                                        className="search-brand-action-btn"
                                        onClick={() => { setOpen(false); navigate('/#showrooms') }}
                                    >
                                        🏢 Showroom
                                    </button>
                                    <button
                                        type="button"
                                        className="search-brand-action-btn"
                                        onClick={() => { setOpen(false); navigate('/#real-gallery') }}
                                    >
                                        📸 Real Gallery
                                    </button>
                                    <button
                                        type="button"
                                        className="search-brand-action-btn"
                                        onClick={() => { setOpen(false); navigate('/contact') }}
                                    >
                                        📞 Contact & Call
                                    </button>
                                    <a
                                        href="https://youtube.com/@shreejaiswalfurniturehouse?si=NUxIxfnqHAn9w_WW"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="search-brand-action-btn"
                                        style={{ color: '#ff6b6b' }}
                                    >
                                        ▶ YouTube Channel
                                    </a>
                                </div>
                            </div>
                        )}

                        {results.length > 0 && (
                            <div className="search-section-label">
                                {isBrandQuery ? "Signature Solid Wood Collection" : "Products Matching Your Search"}
                            </div>
                        )}

                        {results.map((p) => {
                            const pid = p._id || p.id
                            const imgUrl = p.img || (p.images && p.images[0]) || '/ig_profile_logo.jpg'
                            return (
                                <div
                                    key={pid}
                                    className="search-result-item"
                                    onClick={() => handleSelect(p)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <img
                                        src={imgUrl}
                                        alt={p.name}
                                        onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&q=80' }}
                                    />
                                    <div>
                                        <p>{p.name}</p>
                                        <span>{p.category} · ₹{Number(p.price || 0).toLocaleString('en-IN')}</span>
                                    </div>
                                </div>
                            )
                        })}

                        <button
                            type="button"
                            className="search-view-all"
                            onClick={handleSubmit}
                        >
                            View all results for "{query.trim()}" →
                        </button>
                    </motion.div>
                )}

                {open && cleanQuery.length >= 1 && !isBrandQuery && results.length === 0 && (
                    <motion.div
                        className="search-dropdown"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.15 }}
                    >
                        <p className="search-no-result">No results found for "{query.trim()}"</p>
                        <button
                            type="button"
                            className="search-view-all"
                            onClick={handleSubmit}
                        >
                            Search in all products catalog →
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
