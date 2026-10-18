import { Link } from "react-router-dom"

export default function Footer() {
    return (
        <footer className="kanha-footer">
            <div className="kanha-container">
                <div className="kanha-footer-grid">
                    {/* Col 1: Brand Info & Social */}
                    <div className="kanha-footer-col brand-col">
                        <div className="kanha-footer-brand">
                            <img
                                src="/ig_profile_logo.jpg"
                                alt="Shree Jaiswal Furniture House Logo"
                                className="kanha-footer-logo"
                            />


                            <div className="brand-text">
                                <span className="brand-name">Shree Jaiswal</span>
                                <span className="brand-sub">FURNITURE HOUSE</span>
                            </div>
                        </div>

                        <p className="kanha-footer-tagline">
                            Handcrafted Premium MDF &amp; Engineered Wood furniture with Free Delivery within 50 km range and safe doorstep delivery all over India.
                        </p>

                        <div className="kanha-footer-social-row">
                            <a
                                href="https://www.facebook.com/share/1EmwmG1daJ/"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Facebook - Shree Jaiswal Furniture House"
                                className="social-circle-btn"
                            >
                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"></path>
                                </svg>
                            </a>
                            <a
                                href="https://www.instagram.com/p/DZhboeux7O3/?xtok=OW5qanJkcXpta2g5"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Instagram - Shree Jaiswal Furniture House (Logo Updated)"
                                className="social-circle-btn"
                            >
                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"></path>
                                </svg>
                            </a>
                            <a
                                href="https://youtube.com/@shreejaiswalfurniturehouse?si=NUxIxfnqHAn9w_WW"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="YouTube - Shree Jaiswal Furniture House"
                                className="social-circle-btn"
                            >
                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"></path>
                                </svg>
                            </a>
                        </div>
                        <p className="kanha-footer-sub-social">50k+ followers across social media</p>
                    </div>

                    {/* Col 2: Contact Us */}
                    <div className="kanha-footer-col">
                        <p className="col-header">Contact Us</p>
                        <div className="contact-links-list">
                            <a href="tel:+919102163272" className="contact-link">
                                📞 +91 9102163272
                            </a>
                            <a href="mailto:shareejaiswalfurniturehouse@gmail.com" className="contact-link">
                                📧 shareejaiswalfurniturehouse@gmail.com
                            </a>
                            <a
                                href="https://wa.me/919102163272?text=Hi!%20I'd%20like%20to%20know%20more%20about%20Shree%20Jaiswal%20Furniture%20House%20products%20and%20pricing."
                                target="_blank"
                                rel="noreferrer"
                                className="kanha-footer-wa-pill"
                            >
                                💬 WhatsApp Us
                            </a>
                        </div>
                    </div>

                    {/* Col 3: Head Office & Branches */}
                    <div className="kanha-footer-col">
                        <p className="col-header">Head Office & Showroom</p>
                        <p className="address-line">Raj Mandir Gali, Bigu Meat House ke bagal me</p>
                        <p className="address-line">Ghorasahan, East Champaran, Bihar — 845303</p>
                        <a
                            href="https://business.google.com/n/2495463021651554726/searchprofile?hl=en-GB"
                            target="_blank"
                            rel="noreferrer"
                            className="maps-link"
                        >
                            📍 View Google Business Profile & Reviews →
                        </a>

                        <p className="col-header branch-header">Branches & Workshop</p>
                        <p className="branch-line">Ghorasahan Main Flagship Showroom</p>
                        <p className="branch-line">Raj Mandir Gali Manufacturing Workshop</p>
                    </div>

                    {/* Col 4: Explore */}
                    <div className="kanha-footer-col">
                        <p className="col-header">Explore</p>
                        <nav className="explore-links">
                            <Link to="/">Home</Link>
                            <Link to="/shop">Shop Catalog</Link>
                            <a href="/#showrooms">Showrooms</a>
                            <Link to="/about">About Brand</Link>
                            <a href="/#custom">Custom Furniture</a>
                            <Link to="/contact">Contact & Enquiry</Link>
                            <Link to="/admin" style={{ color: '#d4af37', fontWeight: 600 }}>🔐 Staff & Admin Portal</Link>
                        </nav>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="kanha-footer-bottom">
                    <div className="bottom-row">
                        <p className="copyright-text">
                            © {new Date().getFullYear()} Shree Jaiswal Furniture House. All rights reserved.
                            <Link to="/about" className="privacy-link">Privacy Policy</Link>
                        </p>
                        <p className="guarantee-text">
                            10-Year Guarantee on solid wood <span className="tc-note">T&amp;C Apply</span>
                        </p>
                    </div>
                    <p className="developer-credit">
                        Handcrafted with ❤️ for Bihar's finest homes
                    </p>
                </div>
            </div>
        </footer>
    )
}
