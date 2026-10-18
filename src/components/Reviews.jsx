import { motion } from "framer-motion"

const reviews = [
    {
        name: "Vikramaditya Narayan",
        city: "Patna, Bihar",
        product: "Royale MDF King Bed",
        rating: 5,
        date: "October 2026",
        text: "Ordered a custom MDF King Bed with hydraulic storage. The board density and finish are genuinely far superior to big online brands. Delivered safely in Patna with zero hassle. Highly recommend Shree Jaiswal!"
    },
    {
        name: "Pooja & Rakesh Verma",
        city: "Muzaffarpur, Bihar",
        product: "Luxury L-Shape Sofa Set",
        rating: 5,
        date: "September 2026",
        text: "The emerald velvet fabric and high-density foam cushions are top notch. Exactly the luxury look we saw on Pinterest. Best part is their direct factory pricing — saved almost ₹18,000 compared to showroom quotes!"
    },
    {
        name: "Sunil Kumar Jha",
        city: "Motihari, Bihar",
        product: "6-Seater Premium MDF Dining Table",
        rating: 5,
        date: "August 2026",
        text: "The MDF dining set is heavy, solid, and beautifully polished. You can immediately feel the premium weight and smooth laminated finish. 10-year warranty gives complete peace of mind."
    },
    {
        name: "Anjali Kumari",
        city: "Ghorasahan, Bihar",
        product: "Heritage 4-Door Wardrobe + Vanity",
        rating: 5,
        date: "October 2026",
        text: "Got our full shadi bedroom package made here. The 4-door wardrobe with LED vanity mirror looks grand. The carpenters took exact wall measurements and installed everything flawlessly."
    }
]

export default function Reviews() {
    return (
        <section className="kanha-section bg-surface">
            <div className="kanha-container">
                <div className="kanha-section-header text-center">
                    <p className="kanha-section-eyebrow">CUSTOMER STORIES</p>
                    <h2 className="kanha-section-title">Loved by Families Across Bihar</h2>
                    <p className="kanha-section-sub">
                        Real experiences from verified homeowners who transformed their spaces with our furniture.
                    </p>
                </div>

                <div className="kanha-reviews-grid">
                    {reviews.map((r, i) => (
                        <motion.div
                            key={r.name}
                            className="kanha-review-card"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <div className="review-top-row">
                                <div className="review-stars">
                                    {"★".repeat(r.rating)}
                                </div>
                                <span className="verified-badge">✓ Verified Buyer</span>
                            </div>

                            <p className="review-quote">"{r.text}"</p>

                            <div className="review-footer">
                                <div className="reviewer-avatar">
                                    {r.name.charAt(0)}
                                </div>
                                <div className="reviewer-details">
                                    <h4 className="reviewer-name">{r.name}</h4>
                                    <p className="reviewer-meta">{r.city} · <em>{r.product}</em></p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <div className="kanha-review-summary-banner">
                    <div className="summary-left">
                        <div className="google-badge-pill" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#ffffff', padding: '4px 12px', borderRadius: '16px', border: '1px solid #e5e7eb', width: 'fit-content', marginBottom: '8px' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                            </svg>
                            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#374151' }}>Google Verified Business</span>
                        </div>
                        <span className="summary-score">4.9 / 5.0</span>
                        <div className="summary-stars">★★★★★</div>
                        <span className="summary-count">Based on 1,450+ Verified Customer Reviews Across Bihar</span>
                    </div>
                    <div className="summary-right">
                        <a
                            href="https://business.google.com/n/2495463021651554726/searchprofile?hl=en-GB"
                            target="_blank"
                            rel="noreferrer"
                            className="kanha-btn-google-reviews"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                            </svg>
                            <span>⭐ View Google Profile & Reviews →</span>
                        </a>
                    </div>
                </div>
            </div>
        </section>
    )
}
