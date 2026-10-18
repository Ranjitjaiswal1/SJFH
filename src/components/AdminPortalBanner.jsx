import { Link } from "react-router-dom"
import { motion } from "framer-motion"

export default function AdminPortalBanner() {
    return (
        <section className="kanha-admin-prefooter-section" id="admin-portal-banner">
            <div className="kanha-container">
                <motion.div
                    className="kanha-admin-prefooter-card"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="kanha-admin-prefooter-left">
                        <div className="admin-lock-badge">
                            🔐
                        </div>
                        <div className="admin-prefooter-info">
                            <span className="admin-prefooter-eyebrow">Store Administration</span>
                            <h3 className="admin-prefooter-title">Shree Jaiswal Admin &amp; Staff Portal</h3>
                            <p className="admin-prefooter-desc">
                                Authorized access for owner and staff. Update product catalog, edit selling &amp; original prices, monitor customer enquiries, and track orders.
                            </p>
                        </div>
                    </div>

                    <div className="kanha-admin-prefooter-actions">
                        <Link to="/login" className="kanha-btn-customer-side">
                            <span>👤 Customer Login</span>
                        </Link>
                        <Link to="/admin" className="kanha-btn-admin-portal-main">
                            <span>🔐 Open Admin Portal</span>
                            <span className="arrow">→</span>
                        </Link>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}
