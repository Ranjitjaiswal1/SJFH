import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import { useWishlist } from "../context/WishlistContext"
import SearchBar from "./SearchBar"

export default function Navbar() {
    const [open, setOpen] = useState(false)
    const [scrolled, setScrolled] = useState(false)
    const { user, logout } = useAuth()
    const { count } = useCart()
    const { wishlist } = useWishlist()
    const location = useLocation()
    const navigate = useNavigate()

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 30)
        window.addEventListener("scroll", onScroll)
        return () => window.removeEventListener("scroll", onScroll)
    }, [])

    const navLinks = [
        { label: "Home", to: "/" },
        { label: "Shop", to: "/shop" },
        { label: "Real Gallery", to: "/#real-gallery", isAnchor: true },
        { label: "Showrooms", to: "/#showrooms", isAnchor: true },
        { label: "Custom Made", to: "/#custom", isAnchor: true },
        { label: "About", to: "/about" },
        { label: "Contact", to: "/contact" },
        { label: "🔐 Admin Portal", to: "/admin" },
    ]

    const handleNavClick = (link) => {
        setOpen(false)
        if (link.isAnchor) {
            const anchorId = link.to.replace("/#", "")
            if (location.pathname !== "/") {
                navigate(link.to)
            } else {
                const el = document.getElementById(anchorId)
                if (el) el.scrollIntoView({ behavior: "smooth" })
            }
        }
    }

    return (
        <>
            {/* Top Bar with Brand & Location */}
            <div className="kanha-top-bar">
                <div className="kanha-top-container">
                    <div className="kanha-top-left">
                        <span className="kanha-top-item">
                            📍 <strong>Shree Jaiswal Furniture House</strong> · Ghorasahan, Motihari, Bihar
                        </span>
                        <span className="kanha-top-sep">|</span>
                        <a href="tel:+919102163272" className="kanha-top-item">
                            📞 +91 9102163272
                        </a>
                        <span className="kanha-top-sep">|</span>
                        <Link to="/admin" className="kanha-top-admin-tag" title="Owner Admin Portal">
                            🔐 Admin
                        </Link>
                    </div>
                    <div className="kanha-top-right">
                        <span className="kanha-top-highlight">🪵 Premium MDF & Engineered Wood</span>
                        <span className="kanha-top-sep">|</span>
                        <span>🚚 Free Delivery up to 500 km</span>
                        <span className="kanha-top-sep">|</span>
                        <Link to="/admin" className="kanha-top-item" style={{ color: '#facc15', fontWeight: 800 }}>
                            🔐 Admin Portal
                        </Link>
                        <span className="kanha-top-sep">|</span>
                        <a
                            href="https://youtube.com/@shreejaiswalfurniturehouse?si=NUxIxfnqHAn9w_WW"
                            target="_blank"
                            rel="noreferrer"
                            className="kanha-top-item"
                            style={{ color: '#ff6b6b', fontWeight: 600 }}
                        >
                            ▶ YouTube Channel
                        </a>
                    </div>
                </div>
            </div>

            <header className={`kanha-header ${scrolled ? "kanha-header-scrolled" : ""}`}>
                <div className="kanha-header-container">
                {/* Brand Logo & Title */}
                <Link to="/" className="kanha-brand" onClick={() => setOpen(false)}>
                    <img
                        src="/ig_profile_logo.jpg"
                        alt="Shree Jaiswal Furniture House"
                        className="kanha-brand-logo"
                    />

                    <div className="kanha-brand-text">
                        <span className="kanha-brand-name">Shree Jaiswal</span>
                        <span className="kanha-brand-sub">FURNITURE HOUSE</span>
                    </div>
                </Link>


                {/* Desktop Navigation Links */}
                <nav className="kanha-nav-links">
                    {navLinks.map((link, i) => {
                        const isActive = !link.isAnchor && location.pathname === link.to
                        return link.isAnchor ? (
                            <a
                                key={i}
                                href={link.to}
                                onClick={(e) => {
                                    e.preventDefault()
                                    handleNavClick(link)
                                }}
                                className="kanha-nav-item"
                            >
                                {link.label}
                            </a>
                        ) : (
                            <Link
                                key={i}
                                to={link.to}
                                className={`kanha-nav-item ${isActive ? "active" : ""}`}
                            >
                                {link.label}
                                {isActive && <span className="kanha-nav-indicator" />}
                            </Link>
                        )
                    })}
                </nav>

                {/* Center Search Bar with Logo */}
                <div className="kanha-search-box">
                    <SearchBar />
                </div>

                {/* Right Action Icons */}
                <div className="kanha-actions">
                    {/* Wishlist */}
                    <Link to="/wishlist" className="kanha-action-btn" title="Wishlist">
                        <span className="action-icon">🤍</span>
                        {wishlist && wishlist.length > 0 && (
                            <span className="kanha-badge">{wishlist.length}</span>
                        )}
                    </Link>

                    {/* Cart */}
                    <Link to="/cart" className="kanha-action-btn" title="Cart">
                        <span className="action-icon">🛒</span>
                        {count > 0 && <span className="kanha-badge">{count}</span>}
                    </Link>

                    {/* Direct Admin Portal Button (Desktop) */}
                    <Link to="/admin" className="kanha-admin-nav-btn desktop-only" title="Owner & Staff Admin Portal">
                        <span className="admin-nav-icon">🔐</span>
                        <span className="admin-nav-text">Admin</span>
                    </Link>

                    {/* Direct Admin Portal Button (Mobile Quick Tap) */}
                    <Link to="/admin" className="kanha-mobile-admin-btn mobile-only-inline" title="Admin Portal">
                        <span className="admin-nav-icon">🔐</span>
                        <span className="admin-nav-text">Admin</span>
                    </Link>

                    {/* User / Login */}
                    {user ? (
                        <div className="kanha-user-pill">
                            <span className="user-icon">👤</span>
                            <span className="user-name">{user.name?.split(" ")[0] || "Account"}</span>
                            {user.role === "admin" && (
                                <Link to="/admin" className="kanha-admin-tag">Admin</Link>
                            )}
                            <button onClick={logout} className="kanha-logout-link" title="Logout">✕</button>
                        </div>
                    ) : (
                        <div className="kanha-side-auth-group desktop-only">
                            <Link to="/login" className="kanha-login-btn" title="Customer Login">
                                <span className="login-icon">👤</span>
                                <span className="login-text">Login</span>
                            </Link>
                        </div>
                    )}

                    {/* Mobile Hamburger Button */}
                    <button
                        className="kanha-hamburger"
                        onClick={() => setOpen(!open)}
                        aria-label="Toggle navigation menu"
                    >
                        {open ? "✕" : "☰"}
                    </button>
                </div>
            </div>


            {/* Mobile Persistent Search Bar (Always visible on mobile/tablets) */}
            <div className="kanha-mobile-header-search">
                <SearchBar />
            </div>


            {/* Mobile Navigation Drawer */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        className="kanha-mobile-menu"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                    >
                        <div className="kanha-mobile-links">
                            {/* Prominent Admin Portal Banner in Mobile Menu */}
                            <Link
                                to="/admin"
                                onClick={() => setOpen(false)}
                                className="kanha-mobile-admin-featured-link"
                            >
                                <span className="mobile-admin-feat-icon">🔐</span>
                                <div className="mobile-admin-feat-content">
                                    <span className="mobile-admin-feat-title">Owner & Staff Admin Portal</span>
                                    <span className="mobile-admin-feat-sub">Manage Products, Orders & Prices →</span>
                                </div>
                            </Link>

                            {navLinks.map((link, i) => (
                                link.isAnchor ? (
                                    <a
                                        key={i}
                                        href={link.to}
                                        onClick={(e) => {
                                            e.preventDefault()
                                            handleNavClick(link)
                                        }}
                                        className="mobile-link"
                                    >
                                        {link.label}
                                    </a>
                                ) : (
                                    <Link
                                        key={i}
                                        to={link.to}
                                        onClick={() => setOpen(false)}
                                        className={`mobile-link ${link.to === '/admin' ? 'mobile-link-admin-highlight' : ''}`}
                                    >
                                        {link.label}
                                    </Link>
                                )
                            ))}
                            <Link to="/login" onClick={() => setOpen(false)} className="mobile-link">
                                👤 Customer Login / Account
                            </Link>
                        </div>
                        <div className="kanha-mobile-footer">
                            <a
                                href="https://wa.me/919102163272"
                                target="_blank"
                                rel="noreferrer"
                                className="mobile-wa-btn"
                            >
                                💬 WhatsApp: +91 9102163272
                            </a>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
        </>
    )
}
