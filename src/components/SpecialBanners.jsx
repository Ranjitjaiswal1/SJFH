import { Link } from "react-router-dom"

export default function SpecialBanners() {
    return (
        <section className="kanha-split-banners-section">
            <div className="kanha-container">
                {/* Official Store Signboard Banner */}
                <div className="kanha-official-banner-showcase">
                    <a
                        href="https://wa.me/919102163272?text=नमस्ते!%20मैंने%20आपका%20श्री%20जयसवाल%20फर्नीचर%20हाउस%20का%20₹51,000%20में%2030%20सामान%20वाला%20बैनर%20देखा।%20कृपया%20विवरण%20शेयर%20करें।"
                        target="_blank"
                        rel="noreferrer"
                        className="kanha-showcase-link"
                        title="Click to inquire on WhatsApp"
                    >
                        <img
                            src="/store_official_banner.png"
                            alt="श्री जयसवाल फर्नीचर हाउस - ₹51,000 में 30 सामान"
                            className="kanha-showcase-img"
                            loading="lazy"
                        />
                    </a>
                </div>

                <div className="kanha-split-grid">
                    {/* Banner 1: Shadi Set with Sofa (₹75,000) */}
                    <div
                        className="kanha-promo-card"
                        style={{
                            backgroundImage: `linear-gradient(to right, rgba(22, 39, 36, 0.94) 0%, rgba(22, 39, 36, 0.65) 60%, rgba(22, 39, 36, 0.25) 100%), url('https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1000&q=80')`
                        }}
                    >
                        <div className="kanha-promo-content">
                            <span className="kanha-promo-tag">💍 SHADI SPECIAL COMBO</span>
                            <h3 className="kanha-promo-title">Shadi Set with Sofa</h3>
                            <p className="kanha-promo-desc">
                                King Double Bed + 5-Seater Royal Sofa Set + Almirah + Designer LED Dressing Table + Center Table. Premium Heavy MDF Wood.
                            </p>
                            <div className="kanha-promo-pricing">
                                <span className="promo-price">Complete Set ₹75,000</span>
                                <span className="promo-mrp">₹1,10,000</span>
                            </div>
                            <div className="kanha-promo-btns">
                                <Link to="/shop?search=shadi" className="kanha-btn-gold">
                                    Shop Shadi Set →
                                </Link>
                                <a
                                    href="https://wa.me/919102163272?text=Hello%20Shree%20Jaiswal%20Furniture%20House,%20I%20am%20interested%20in%20the%20Shadi%20Set%20with%20Sofa%20for%20Rs%2075,000.%20Please%20share%20all%20photos%20and%20details."
                                    target="_blank"
                                    rel="noreferrer"
                                    className="kanha-btn-wa-light"
                                >
                                    💬 WhatsApp Quote
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Banner 2: Maha Package with Electronics (₹1,11,000) */}
                    <div
                        className="kanha-promo-card"
                        style={{
                            backgroundImage: `linear-gradient(to right, rgba(30, 27, 24, 0.94) 0%, rgba(30, 27, 24, 0.65) 60%, rgba(30, 27, 24, 0.25) 100%), url('https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1000&q=80')`
                        }}
                    >
                        <div className="kanha-promo-content">
                            <span className="kanha-promo-tag gold">⚡ ALL-IN-ONE MAHA DHAMAKA</span>
                            <h3 className="kanha-promo-title">Maha Package with Electronics</h3>
                            <p className="kanha-promo-desc">
                                Complete Wedding Furniture (Bed + Sofa Set + Almirah + Dressing) + Home Electronics: High-Cooling Cooler + Refrigerator (Fridge) + Washing Machine!
                            </p>
                            <div className="kanha-promo-pricing">
                                <span className="promo-price">All-Inclusive ₹1,11,000</span>
                                <span className="promo-mrp">₹1,65,000</span>
                            </div>
                            <div className="kanha-promo-btns">
                                <Link to="/shop?search=maha" className="kanha-btn-gold">
                                    View Maha Package →
                                </Link>
                                <a
                                    href="https://wa.me/919102163272?text=Hello%20Shree%20Jaiswal%20Furniture%20House,%20I%20am%20interested%20in%20the%20Maha%20Package%20with%20Electronics%20(Cooler,%20Fridge,%20Washing%20Machine)%20for%20Rs%201,11,000.%20Please%20share%20details."
                                    target="_blank"
                                    rel="noreferrer"
                                    className="kanha-btn-wa-light"
                                >
                                    💬 WhatsApp Quote
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
