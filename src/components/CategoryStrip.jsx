import { Link } from "react-router-dom"

const categories = [
    {
        id: "all",
        label: "All",
        img: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=200&q=80",
        href: "/shop"
    },
    {
        id: "mandir",
        label: "Mandir",
        img: "/products/mandir_clean_1.jpg",
        href: "/shop?category=Mandir"
    },
    {
        id: "chair",
        label: "Chairs",
        img: "/products/chair_clean_1.jpg",
        href: "/shop?category=Chair"
    },
    {
        id: "beds",
        label: "Beds",
        img: "/products/bed_clean_1.jpg",
        href: "/shop?category=Bed"
    },
    {
        id: "sofas",
        label: "Sofas",
        img: "/products/sofa_clean_1.jpg",
        href: "/shop?category=Sofa"
    },
    {
        id: "dining",
        label: "Dining Set",
        img: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=200&q=80",
        href: "/shop?category=Dining"
    },
    {
        id: "dressing",
        label: "Dressing",
        img: "https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?w=200&q=80",
        href: "/shop?category=Dressing"
    },
    {
        id: "wardrobes",
        label: "Wardrobes",
        img: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=200&q=80",
        href: "/shop?category=Almirah"
    },
    {
        id: "custom",
        label: "Custom Made",
        img: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=200&q=80",
        href: "/#custom"
    }
]

export default function CategoryStrip({ activeCategory, onSelectCategory }) {
    return (
        <div className="kanha-cat-strip-wrap">
            <div className="kanha-cat-strip-container">
                <div className="kanha-cat-scroll">
                    {categories.map((cat) => {
                        const isSelected = activeCategory && activeCategory.toLowerCase() === cat.id.toLowerCase()
                        return (
                            <Link
                                key={cat.id}
                                to={cat.href}
                                onClick={(e) => {
                                    if (onSelectCategory && cat.id !== "custom") {
                                        e.preventDefault()
                                        onSelectCategory(cat.label.split(" ")[0])
                                    }
                                }}
                                className={`kanha-cat-circle-item ${isSelected ? "selected" : ""}`}
                            >
                                <div className="kanha-cat-circle-img-wrap">
                                    <img
                                        src={cat.img}
                                        alt={cat.label}
                                        className="kanha-cat-circle-img"
                                        loading="lazy"
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200&q=80';
                                        }}
                                    />
                                </div>
                                <span className="kanha-cat-circle-label">{cat.label}</span>
                            </Link>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
