import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { useCart } from "../context/CartContext"

// Curated items for top category shelves - 4 full products per shelf to fill all 4 desktop columns
const SHELVES = [
    {
        id: "bed",
        title: "Beds",
        cat: "Bed",
        viewAllLink: "/shop?cat=Bed",
        products: [
            {
                _id: "p1",
                name: "Royale MDF King Bed",
                subtitle: "Premium MDF wood with hydraulic storage",
                price: 29999,
                originalPrice: 45000,
                img: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80"
            },
            {
                _id: "p5",
                name: "Minimalist MDF Platform Bed",
                subtitle: "Low-height Japanese design orthopedic base",
                price: 24500,
                originalPrice: 32000,
                img: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800&q=80"
            },
            {
                _id: "p10",
                name: "Imperial Velvet Wingback King Bed",
                subtitle: "Heavy-duty hydraulic lift with quilted velvet",
                price: 34999,
                originalPrice: 49000,
                img: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80"
            },
            {
                _id: "p11",
                name: "Heritage Hand-Carved MDF Bed",
                subtitle: "Traditional four-poster premium MDF frame",
                price: 41000,
                originalPrice: 56000,
                img: "https://images.unsplash.com/photo-1505693314120-0d443867891c?w=800&q=80"
            }
        ]
    },
    {
        id: "dining",
        title: "Dining Set",
        cat: "Dining",
        viewAllLink: "/shop?cat=Dining",
        products: [
            {
                _id: "p3",
                name: "Grand 6-Seater MDF Dining",
                subtitle: "Handcrafted MDF dining table with 6 cushioned chairs",
                price: 38500,
                originalPrice: 52000,
                img: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800&q=80"
            },
            {
                _id: "p12",
                name: "Luxury Italian Marble Dining",
                subtitle: "Stain-resistant glossy top with velvet chairs",
                price: 46000,
                originalPrice: 62000,
                img: "https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?w=800&q=80"
            },
            {
                _id: "p13",
                name: "Compact 4-Seater Wooden Dining",
                subtitle: "Space-saving MDF table with 4 ergonomic chairs",
                price: 23500,
                originalPrice: 32000,
                img: "https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=800&q=80"
            },
            {
                _id: "p14",
                name: "Royal Onyx Round Dining Set",
                subtitle: "Round dining table with turntable Lazy Susan",
                price: 52000,
                originalPrice: 70000,
                img: "https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?w=800&q=80"
            }
        ]
    },
    {
        id: "sofa",
        title: "Sofas",
        cat: "Sofa",
        viewAllLink: "/shop?cat=Sofa",
        products: [
            {
                _id: "p2",
                name: "Imperial Velvet L-Shape Sofa",
                subtitle: "High-density 40D foam with chaise lounger",
                price: 34999,
                originalPrice: 48000,
                img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80"
            },
            {
                _id: "p6",
                name: "Scandinavian 3-Seater Sofa",
                subtitle: "Warm beige breathable linen with oak wood legs",
                price: 22000,
                originalPrice: 29000,
                img: "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800&q=80"
            },
            {
                _id: "p15",
                name: "Chesterfield Leatherette 7-Seater",
                subtitle: "Deep button-tufted royal sectional design",
                price: 48000,
                originalPrice: 68000,
                img: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80"
            },
            {
                _id: "p16",
                name: "Modern Curved Boucle Sofa",
                subtitle: "Chic cream textured boucle living room piece",
                price: 31500,
                originalPrice: 42000,
                img: "https://images.unsplash.com/photo-1567016432779-094069958ea5?w=800&q=80"
            }
        ]
    },
    {
        id: "almirah",
        title: "Wardrobes & Almirahs",
        cat: "Almirah",
        viewAllLink: "/shop?cat=Almirah",
        products: [
            {
                _id: "p4",
                name: "Heritage 4-Door Wardrobe",
                subtitle: "Spacious with full-length dressing mirror & lock",
                price: 32000,
                originalPrice: 44000,
                img: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80"
            },
            {
                _id: "p9",
                name: "Classic MDF Almirah",
                subtitle: "Handcrafted MDF finish with secret compartment",
                price: 26000,
                originalPrice: 34000,
                img: "https://images.unsplash.com/photo-1558997519-83ea9252edf8?w=800&q=80"
            },
            {
                _id: "p17",
                name: "Modern Glass Sliding Wardrobe",
                subtitle: "Tinted reflective sliding doors with sensor LED",
                price: 37500,
                originalPrice: 52000,
                img: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&q=80"
            },
            {
                _id: "p18",
                name: "Heavy-Duty Steel Safe Almirah",
                subtitle: "Powder-coated double locker with security keys",
                price: 18500,
                originalPrice: 25000,
                img: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80"
            }
        ]
    }
]

export default function CategoryShelves() {
    const navigate = useNavigate()
    const { addToCart } = useCart()

    const handleWhatsApp = (e, p) => {
        e.stopPropagation()
        const text = `Hi Shree Jaiswal Furniture House! I am interested in "${p.name}" (Price: ₹${Number(p.price).toLocaleString('en-IN')}). Could you please share more pictures, delivery details, and best discount?\n\nProduct Link: ${window.location.origin}/product/${p._id}`
        window.open(`https://wa.me/919102163272?text=${encodeURIComponent(text)}`, "_blank")
    }

    return (
        <section className="kanha-shelves-section">
            <div className="kanha-container">
                {SHELVES.map((shelf, idx) => (
                    <div key={shelf.id} className="kanha-shelf-block">
                        {/* Shelf Header */}
                        <div className="kanha-shelf-header">
                            <h2 className="kanha-shelf-title">{shelf.title}</h2>
                            <button
                                className="kanha-shelf-view-all"
                                onClick={() => navigate(shelf.viewAllLink)}
                            >
                                View all <span className="arrow">→</span>
                            </button>
                        </div>

                        {/* Shelf Products: Full Span */}
                        <div className="kanha-shelf-grid">
                            {shelf.products.map((p, pIdx) => {
                                const orig = p.originalPrice || Math.round(Number(p.price) * 1.25)
                                const discountPct = orig > p.price ? Math.round(((orig - p.price) / orig) * 100) : 25
                                const savings = Math.max(0, orig - p.price)
                                const emiAmount = Math.round(Number(p.price) / 12)

                                return (
                                    <motion.div
                                        key={p._id || pIdx}
                                        className="kanha-shelf-card"
                                        initial={{ opacity: 0, y: 15 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: pIdx * 0.1 }}
                                        onClick={() => navigate(`/product/${p._id}`, { state: { product: p } })}
                                    >
                                        {/* Product Image Box */}
                                        <div className="kanha-shelf-img-box">
                                            <img
                                                src={p.img}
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
                                                <span className="kanha-trending-pill">
                                                    ⭐ Top Seller
                                                </span>
                                            </div>

                                            {/* In Stock Tag */}
                                            <div className="kanha-img-stock-tag">
                                                <span className="stock-dot"></span>
                                                <span>In Stock • Ready to Ship</span>
                                            </div>
                                        </div>

                                        {/* Product Details - Richly Packed */}
                                        <div className="kanha-shelf-card-body">
                                            {/* Category & Rating Row */}
                                            <div className="kanha-card-meta-row">
                                                <span className="kanha-meta-cat">
                                                    {shelf.cat || "Furniture"}
                                                </span>
                                                <span className="kanha-meta-rating">
                                                    <span className="star">★</span> 4.9
                                                    <span className="kanha-meta-rev">(38)</span>
                                                </span>
                                            </div>

                                            {/* Product Title */}
                                            <h3 className="kanha-shelf-prod-title" title={p.name}>
                                                {p.name}
                                            </h3>

                                            {/* Subtitle */}
                                            <p className="kanha-shelf-prod-sub">
                                                {p.subtitle || "Premium solid seasoned timber"}
                                            </p>

                                            {/* Feature Chips */}
                                            <div className="kanha-card-tags-wrap">
                                                <span className="kanha-feature-chip">🪵 Solid Wood</span>
                                                <span className="kanha-feature-chip">🛡️ 5-Yr Warranty</span>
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
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}
