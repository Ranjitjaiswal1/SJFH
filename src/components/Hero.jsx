import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Link } from "react-router-dom"

const slides = [
    {
        id: "official-store-banner",
        isBanner: true,
        bannerImg: "/store_official_banner.png",
        title: "श्री जयसवाल फर्नीचर हाउस - घोड़ासहन",
        waText: "नमस्ते! मैंने आपका श्री जयसवाल फर्नीचर हाउस का ₹51,000 / 30 सामान वाला ऑफिशियल बैनर देखा। कृपया पूरी जानकारी और शादी पैकेज कैटलॉग शेयर करें।",
        ctaLink: "/shop?search=shadi"
    },
    {
        id: 1,
        tag: "UP TO 40% OFF",
        title: "Wide range of Sofas",
        subtitle: "For your home that matches your style",
        bgImg: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600&q=85",
        ctaText: "Shop Collection",
        ctaLink: "/shop",
        waText: "Hi! I am interested in your wide range of sofas.",
        badge: "⭐ Bestselling Range"
    },

    {
        id: 2,
        tag: "Master Bedroom Collection",
        title: "Royal MDF King Beds With Hydraulic Storage",
        subtitle: "Zero-noise joint engineering, termite-proof premium MDF, and custom upholstered headboards.",
        bgImg: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1600&q=85",
        ctaText: "Shop Bedroom Range",
        ctaLink: "/shop?cat=Bed",
        waText: "Hi! I want to inquire about custom size MDF King Beds.",
        badge: "🛡️ 10-Year Guarantee"
    },
    {
        id: 3,
        tag: "Dining & Family Feasts",
        title: "Solid Wood 6-Seater Dining Tables & Chairs",
        subtitle: "Heat and scratch-resistant melamine finish with comfortable ergonomic cushioned seating.",
        bgImg: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=1600&q=85",
        ctaText: "View Dining Sets",
        ctaLink: "/shop?cat=Dining",
        waText: "Hi! Please share the latest dining table designs and prices.",
        badge: "⭐ Factory Direct Savings"
    }
]

export default function Hero() {
    const [current, setCurrent] = useState(0)

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrent(prev => (prev + 1) % slides.length)
        }, 6000)
        return () => clearInterval(timer)
    }, [])

    const slide = slides[current]

    return (
        <section className="kanha-hero-slider">
            <AnimatePresence mode="wait">
                <motion.div
                    key={slide.id}
                    className={`kanha-hero-slide ${slide.isBanner ? 'banner-slide' : ''}`}
                    style={slide.isBanner ? { background: '#991b1b' } : { backgroundImage: `url(${slide.bgImg})` }}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.6 }}
                >
                    {slide.isBanner ? (
                        <div className="kanha-hero-banner-slide-inner">
                            <a
                                href={`https://wa.me/919102163272?text=${encodeURIComponent(slide.waText)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="kanha-official-banner-link"
                                title="Click to chat on WhatsApp"
                            >
                                <img
                                    src={slide.bannerImg}
                                    alt="श्री जयसवाल फर्नीचर हाउस बैनर"
                                    className="kanha-official-banner-img"
                                />
                            </a>
                            <div className="kanha-official-banner-bar">
                                <span className="kanha-banner-chip">📍 घोड़ासहन, पूर्वी चम्पारण (बिहार)</span>
                                <span className="kanha-banner-chip gold">💥 ₹51,000 में 30 सामान उपलब्ध</span>
                                <a
                                    href={`https://wa.me/919102163272?text=${encodeURIComponent(slide.waText)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="kanha-btn-wa-compact"
                                >
                                    💬 WhatsApp पर बात करें (9102163272)
                                </a>
                                <Link to="/shop?search=shadi" className="kanha-btn-gold-compact">
                                    🛒 ₹51,000 शादी पैकेज
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="kanha-hero-overlay" />
                            <div className="kanha-hero-content">
                                <motion.div
                                    className="kanha-hero-badge-wrap"
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                >
                            <span className="kanha-hero-tag">{slide.tag}</span>
                            <span className="kanha-hero-pill">{slide.badge}</span>
                        </motion.div>

                        <motion.h1
                            className="kanha-hero-title"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            {slide.title}
                        </motion.h1>

                        <motion.p
                            className="kanha-hero-subtitle"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            {slide.subtitle}
                        </motion.p>

                        <motion.div
                            className="kanha-hero-actions"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            <Link to={slide.ctaLink} className="kanha-btn-primary">
                                {slide.ctaText} →
                            </Link>
                            <a
                                href={`https://wa.me/919102163272?text=${encodeURIComponent(slide.waText)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="kanha-btn-wa"
                            >
                                💬 WhatsApp Us
                            </a>
                        </motion.div>

                        <div className="kanha-hero-perks">
                            <div className="hero-perk-item">
                                <span className="perk-icon">🏛️</span>
                                <span>100% Solid Seasoned Wood</span>
                            </div>
                            <div className="hero-perk-item">
                                <span className="perk-icon">🛡️</span>
                                <span>10-Year Guarantee</span>
                            </div>
                            <div className="hero-perk-item">
                                <span className="perk-icon">🚚</span>
                                <span>Free Delivery within 50 km</span>
                            </div>
                            <div className="hero-perk-item">
                                <span className="perk-icon">📐</span>
                                <span>100% Custom Sizes</span>
                            </div>
                        </div>
                    </div>
                </>
            )}
            </motion.div>
            </AnimatePresence>

            {/* Previous & Next Arrows */}
            <button
                className="kanha-slider-arrow prev"
                onClick={() => setCurrent(prev => (prev - 1 + slides.length) % slides.length)}
                aria-label="Previous Slide"
            >
                ‹
            </button>
            <button
                className="kanha-slider-arrow next"
                onClick={() => setCurrent(prev => (prev + 1) % slides.length)}
                aria-label="Next Slide"
            >
                ›
            </button>

            {/* Slide Navigation Dots */}
            <div className="kanha-slider-dots">
                {slides.map((s, i) => (
                    <button
                        key={s.id}
                        className={`kanha-dot ${i === current ? "active" : ""}`}
                        onClick={() => setCurrent(i)}
                        aria-label={`Slide ${i + 1}`}
                    />
                ))}
            </div>
        </section>
    )
}
