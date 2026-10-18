export default function ShowroomsSection() {
    return (
        <section id="showrooms" className="kanha-section bg-surface-alt">
            <div className="kanha-container">
                <div className="kanha-section-header text-center">
                    <p className="kanha-section-eyebrow">EXPERIENCE IN PERSON</p>
                    <h2 className="kanha-section-title">Visit Our Showroom & Workshop</h2>
                    <p className="kanha-section-sub">
                        Touch, feel, and experience the premium furniture quality in person at our flagship showroom in Bihar.
                    </p>
                </div>

                <div className="kanha-showroom-card">
                    <div className="kanha-showroom-img-wrap">
                        <img
                            src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=900&q=80"
                            alt="Shree Jaiswal Furniture House Showroom"
                            loading="lazy"
                        />
                        <div className="kanha-watermark">
                            <img src="/ig_profile_logo.jpg" alt="" className="kanha-watermark-logo" />
                            <span>SHREE JAISWAL FURNITURE HOUSE</span>
                        </div>
                        <span className="showroom-badge">Flagship Store</span>
                    </div>

                    <div className="kanha-showroom-details">
                        <div className="showroom-tag">SHOWROOM & WORKSHOP</div>
                        <h3 className="showroom-name">Shree Jaiswal Furniture House</h3>
                        
                        <div className="showroom-info-list">
                            <div className="info-item">
                                <span className="icon">📍</span>
                                <div>
                                    <strong>Address:</strong>
                                    <p>Raj Mandir Gali, Bigu Meat House ke bagal me, Ghorasahan, East Champaran, Bihar — 845303</p>
                                </div>
                            </div>

                            <div className="info-item">
                                <span className="icon">🕐</span>
                                <div>
                                    <strong>Working Hours:</strong>
                                    <p>Monday – Sunday: 9:00 AM – 9:00 PM (Open All 7 Days)</p>
                                </div>
                            </div>

                            <div className="info-item">
                                <span className="icon">📞</span>
                                <div>
                                    <strong>Phone / Helpline:</strong>
                                    <p>
                                        <a href="tel:+919102163272">+91 9102163272</a>
                                    </p>
                                </div>
                            </div>

                            <div className="info-item">
                                <span className="icon">🚚</span>
                                <div>
                                    <strong>Service Radius:</strong>
                                    <p>All Over India Delivery Available (Free Delivery within 50 KM range).</p>
                                </div>
                            </div>
                        </div>

                        <div className="showroom-actions">
                            <a
                                href="https://www.google.com/maps/search/?api=1&query=Raj+Mandir+Gali+Bigu+Meat+House+Ghorasahan+East+Champaran+Bihar+845303"
                                target="_blank"
                                rel="noreferrer"
                                className="kanha-btn-directions"
                            >
                                🗺️ Get Directions on Google Maps
                            </a>
                            <a
                                href="tel:+919102163272"
                                className="kanha-btn-call"
                            >
                                📞 Call Showroom
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
