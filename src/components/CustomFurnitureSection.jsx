import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import API from "../api"

// Curated furniture options with real estimate ranges
const FURNITURE_CATALOG = [
    {
        id: "bed",
        label: "🛏️ Custom Bed & Storage",
        title: "King / Queen Solid Bed",
        defaultSize: "King Size (6×6.5 ft) Hydraulic Storage",
        sizes: ["King Size (6×6.5 ft) Hydraulic", "Queen Size (5×6.5 ft) Hydraulic", "Platform Bed (6×6.5 ft)", "Custom Room Dimensions"],
        prices: {
            mdf_hd: [24000, 32000],
            mdf_prelam: [28000, 36000],
            mdf_mr: [20000, 26000],
            mdf_std: [16000, 21000]
        }
    },
    {
        id: "sofa",
        label: "🛋️ Royal Sofa Set / Sectional",
        title: "L-Shape / 5-Seater Sofa Set",
        defaultSize: "6-Seater L-Shape with Lounger",
        sizes: ["6-Seater L-Shape with Lounger", "7-Seater Royal Sectional", "3+1+1 Traditional Set", "Custom Living Room Size"],
        prices: {
            mdf_hd: [30000, 39000],
            mdf_prelam: [35000, 45000],
            mdf_mr: [25000, 33000],
            mdf_std: [21000, 28000]
        }
    },
    {
        id: "almirah",
        label: "🚪 Almirah & Wardrobe",
        title: "Heavy Almirah / Wardrobe",
        defaultSize: "3-Door Master Wardrobe (6.5×4.5 ft)",
        sizes: ["2-Door Compact (6.5×3 ft)", "3-Door Master (6.5×4.5 ft)", "4-Door Grand (6.5×6 ft)", "Full Wall Sliding Wardrobe"],
        prices: {
            mdf_hd: [24000, 32000],
            mdf_prelam: [29000, 38000],
            mdf_mr: [19000, 26000],
            mdf_std: [15000, 21000]
        }
    },
    {
        id: "dining",
        label: "🪑 Handcrafted Dining Set",
        title: "MDF Dining Table Set",
        defaultSize: "6-Seater MDF Dining with Chairs",
        sizes: ["4-Seater Family Table", "6-Seater MDF Dining with Chairs", "8-Seater Grand Banquet", "Italian Marble Top 6-Seater"],
        prices: {
            mdf_hd: [29000, 38000],
            mdf_prelam: [36000, 46000],
            mdf_mr: [24000, 30000],
            mdf_std: [18000, 24000]
        }
    },
    {
        id: "dressing",
        label: "🪞 LED Vanity Dressing Table",
        title: "Royal Touch LED Dressing Table",
        defaultSize: "Standard 3-Tone Touch LED Mirror + Stool",
        sizes: ["Standard 3-Tone Touch LED Mirror + Stool", "Full-Length Mirror with Hidden Storage", "Grand 5-Drawer Imperial Vanity"],
        prices: {
            mdf_hd: [13500, 17500],
            mdf_prelam: [16500, 21500],
            mdf_mr: [12000, 16000],
            mdf_std: [9500, 13500]
        }
    },
    {
        id: "shadi_combo",
        label: "💍 Complete Shadi Special Combo",
        title: "Full Wedding Furniture Set",
        defaultSize: "Bed + Sofa + Almirah + Dressing + Center Table",
        sizes: ["5-Item Shadi Set with Sofa (₹75,000 Special)", "Maha Package with Electronics (₹1,11,000)", "Luxury Custom Wedding Package"],
        prices: {
            mdf_hd: [75000, 95000],
            mdf_prelam: [88000, 115000],
            mdf_mr: [65000, 80000],
            mdf_std: [55000, 70000]
        }
    }
]

const WOOD_OPTIONS = [
    { id: "mdf_hd", name: "Heavy High-Density MDF", hindi: "सुपर मजबूत HD MDF बोर्ड", badge: "Most Popular" },
    { id: "mdf_prelam", name: "Pre-Laminated Designer MDF", hindi: "प्रीमियम प्री-लैमिनेटेड फिनिश", badge: "Luxury" },
    { id: "mdf_mr", name: "Moisture-Resistant Green MDF", hindi: "वाटर रेसिस्टेंट MDF बोर्ड", badge: "Durable" },
    { id: "mdf_std", name: "Standard Smooth MDF", hindi: "स्मूथ एमडीएफ फिनिश", badge: "Budget" }
]

const POLISH_OPTIONS = [
    "Natural Honey Melamine Finish (चमकदार हनी फिनिश)",
    "Rich Dark Walnut Matt (डार्क वॉलनट)",
    "High-Gloss PU Deco Polish (लक्ज़री पीयू)",
    "Velvet / Suede Upholstery (रॉयल फैब्रिक)"
]

export default function CustomFurnitureSection() {
    const [selectedCat, setSelectedCat] = useState("bed")
    const [selectedWood, setSelectedWood] = useState("mdf_hd")
    const [selectedPolish, setSelectedPolish] = useState(POLISH_OPTIONS[0])
    const [selectedSize, setSelectedSize] = useState(FURNITURE_CATALOG[0].defaultSize)
    
    const [customerName, setCustomerName] = useState("")
    const [customerPhone, setCustomerPhone] = useState("")
    const [customNotes, setCustomNotes] = useState("")
    
    const [status, setStatus] = useState("")
    const [submittedData, setSubmittedData] = useState(null)

    // Current category object
    const currentItem = FURNITURE_CATALOG.find(c => c.id === selectedCat) || FURNITURE_CATALOG[0]
    const priceRange = currentItem.prices[selectedWood] || currentItem.prices.mdf_hd

    // Update size default when category changes
    const handleCategoryChange = (catId) => {
        setSelectedCat(catId)
        const cat = FURNITURE_CATALOG.find(c => c.id === catId)
        if (cat) {
            setSelectedSize(cat.defaultSize)
        }
    }

    // Helper to send enquiry to backend
    const saveEnquiryToBackend = async (actionType) => {
        const payload = {
            name: customerName.trim() || "Customer (Direct WhatsApp)",
            phone: customerPhone.trim() || "Not provided",
            message: `[Custom Order - ${actionType}] Item: ${currentItem.title} | Wood: ${selectedWood} | Finish: ${selectedPolish} | Size: ${selectedSize} | Notes: ${customNotes} | Est: ₹${priceRange[0].toLocaleString('en-IN')} - ₹${priceRange[1].toLocaleString('en-IN')}`
        }
        try {
            await API.post("/enquiries", payload)
        } catch (e) {
            console.log("Enquiry recorded locally or backend offline:", e.message)
        }
    }

    // 1. WhatsApp Direct Submission (Kam ka instant function)
    const handleWhatsAppSubmit = (e) => {
        if (e) e.preventDefault()
        
        if (!customerName.trim() || !customerPhone.trim()) {
            alert("Kripya apna Name aur WhatsApp Phone Number darj karein!")
            return
        }

        const woodObj = WOOD_OPTIONS.find(w => w.id === selectedWood)
        const messageText = 
`*Namaste Shree Jaiswal Furniture House!* 🪑
Mujhe custom furniture ka estimate aur design details chahiye:

📋 *Custom Requirements:*
• *Item:* ${currentItem.title}
• *Wood/Material:* ${woodObj ? woodObj.name : selectedWood} (${woodObj ? woodObj.hindi : ''})
• *Polish/Finish:* ${selectedPolish}
• *Approx Size/Type:* ${selectedSize}
• *Special Notes:* ${customNotes || 'As per standard workshop craftsmanship'}

💰 *Estimated Price Range:* ₹${priceRange[0].toLocaleString('en-IN')} – ₹${priceRange[1].toLocaleString('en-IN')}

👤 *Customer Name:* ${customerName.trim()}
📞 *WhatsApp Number:* ${customerPhone.trim()}
📍 *Store:* Ghorasahan Workshop Direct (Bihar)

Kripya iska actual photo catalog, delivery samay aur best discount rate share karein!`

        // Record lead in backend silently
        saveEnquiryToBackend("WhatsApp Click")

        // Open WhatsApp directly
        window.open(`https://wa.me/919102163272?text=${encodeURIComponent(messageText)}`, "_blank")

        setStatus("whatsapp_success")
        setTimeout(() => setStatus(""), 5000)
    }

    // 2. Callback request submission
    const handleCallbackSubmit = async (e) => {
        e.preventDefault()
        if (!customerName.trim() || !customerPhone.trim()) {
            alert("Kripya apna Name aur 10-digit Mobile Number darj karein!")
            return
        }

        setStatus("submitting")
        const quoteRef = "SJFH-" + Math.floor(100000 + Math.random() * 900000)

        await saveEnquiryToBackend(`Callback Quote #${quoteRef}`)

        setSubmittedData({
            quoteRef,
            name: customerName,
            phone: customerPhone,
            item: currentItem.title,
            estMin: priceRange[0],
            estMax: priceRange[1]
        })

        setStatus("success")
        setCustomerName("")
        setCustomerPhone("")
        setCustomNotes("")
    }

    return (
        <section id="custom" className="kanha-custom-section">
            <div className="kanha-container">
                <div className="kanha-custom-card">
                    {/* Left: Workshop Highlights, Real-time Estimate Pill, Direct Carpenter Contact */}
                    <div className="kanha-custom-left">
                        <div className="kanha-custom-badge-row">
                            <span className="kanha-custom-tag">BESPOKE CARPENTRY & WORKSHOP DIRECT</span>
                            <span className="kanha-custom-live-tag">⚡ LIVE ESTIMATOR</span>
                        </div>

                        <h2 className="kanha-custom-title">
                            Get Your Dream Furniture Custom-Made
                        </h2>
                        <p className="kanha-custom-hindi-sub">
                            अपनी पसंद, कमरे की सही नाप और प्रीमियम MDF व मॉडर्न फिनिश में फर्नीचर बनवाएं।
                        </p>

                        <p className="kanha-custom-desc">
                            Don't compromise on standard shop sizes. We build customized beds, modular wardrobes, sectional sofas, and dining sets tailored to your room's exact dimensions, board preference, polish shade, and fabric.
                        </p>

                        {/* Live Estimate Preview Pill on the left side */}
                        <div className="kanha-custom-preview-card">
                            <div className="preview-card-header">
                                <span className="preview-icon">📐</span>
                                <div>
                                    <strong>{currentItem.title}</strong>
                                    <span className="preview-sub">Wood: {WOOD_OPTIONS.find(w => w.id === selectedWood)?.name}</span>
                                </div>
                            </div>
                            <div className="preview-price-row">
                                <div className="preview-price-label">Estimated Budget:</div>
                                <div className="preview-price-val">
                                    ₹{priceRange[0].toLocaleString('en-IN')} – ₹{priceRange[1].toLocaleString('en-IN')}*
                                </div>
                            </div>
                            <div className="preview-inclusion-note">
                                Includes: 100% High-Density Engineered MDF + Anti-Termite Treatment + Fitting
                            </div>
                        </div>

                        <div className="kanha-custom-features">
                            <div className="custom-feat-item">
                                <span className="feat-check">✓</span>
                                <span><strong>Free 3D Layout Consultation:</strong> In-Store or via WhatsApp</span>
                            </div>
                            <div className="custom-feat-item">
                                <span className="feat-check">✓</span>
                                <span><strong>High-Density Engineered Wood:</strong> Premium Heavy MDF & HDHMR Board</span>
                            </div>
                            <div className="custom-feat-item">
                                <span className="feat-check">✓</span>
                                <span><strong>10-Year Guarantee:</strong> Complete anti-termite & borer protection</span>
                            </div>
                            <div className="custom-feat-item">
                                <span className="feat-check">✓</span>
                                <span><strong>Doorstep Delivery & Assembly:</strong> Free within 50 KM (Ghorasahan)</span>
                            </div>
                        </div>

                        {/* Direct Workshop Contact Action */}
                        <div className="kanha-custom-left-cta">
                            <a
                                href="https://wa.me/919102163272?text=Hi%20Shree%20Jaiswal%20Furniture%20House!%20I%20have%20a%20furniture%20photo/design%20from%20Pinterest/Instagram%20and%20want%20to%20know%20if%20you%20can%20make%20it%20and%20at%20what%20cost."
                                target="_blank"
                                rel="noreferrer"
                                className="kanha-btn-wa-large"
                            >
                                📸 Send Any Photo on WhatsApp to Craft
                            </a>
                            <a href="tel:+919102163272" className="kanha-btn-call-subtle">
                                📞 Call Master Carpenter: +91 9102163272
                            </a>
                        </div>
                    </div>

                    {/* Right: Interactive Rate Calculator & Quote Form */}
                    <div className="kanha-custom-right">
                        <div className="kanha-custom-form-wrap">
                            <div className="custom-form-header-row">
                                <div>
                                    <h3 className="custom-form-title">Custom Estimate Calculator</h3>
                                    <p className="custom-form-sub">Select your choices below to see instant estimated pricing.</p>
                                </div>
                                <span className="custom-form-step-badge">100% Free</span>
                            </div>

                            <form onSubmit={handleCallbackSubmit} className="kanha-custom-form">
                                {/* 1. Furniture Item Selector */}
                                <div className="kanha-form-group">
                                    <label>1. Select Furniture Item *</label>
                                    <select
                                        value={selectedCat}
                                        onChange={e => handleCategoryChange(e.target.value)}
                                        className="kanha-select-primary"
                                    >
                                        {FURNITURE_CATALOG.map(cat => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* 2. Wood Selection Chips */}
                                <div className="kanha-form-group">
                                    <label>2. Choose Wood / Material *</label>
                                    <div className="kanha-wood-chips">
                                        {WOOD_OPTIONS.map(wood => (
                                            <button
                                                type="button"
                                                key={wood.id}
                                                className={`kanha-wood-chip ${selectedWood === wood.id ? "active" : ""}`}
                                                onClick={() => setSelectedWood(wood.id)}
                                            >
                                                <div className="chip-top">
                                                    <span className="chip-name">{wood.name}</span>
                                                    <span className="chip-badge">{wood.badge}</span>
                                                </div>
                                                <span className="chip-hindi">{wood.hindi}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* 3. Dimensions / Size */}
                                <div className="kanha-form-group">
                                    <label>3. Size / Dimension Variant</label>
                                    <select
                                        value={selectedSize}
                                        onChange={e => setSelectedSize(e.target.value)}
                                        className="kanha-select-secondary"
                                    >
                                        {currentItem.sizes.map((sz, i) => (
                                            <option key={i} value={sz}>{sz}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* 4. Polish / Finish */}
                                <div className="kanha-form-group">
                                    <label>4. Polish & Fabric Finish</label>
                                    <select
                                        value={selectedPolish}
                                        onChange={e => setSelectedPolish(e.target.value)}
                                        className="kanha-select-secondary"
                                    >
                                        {POLISH_OPTIONS.map((pol, i) => (
                                            <option key={i} value={pol}>{pol}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Dynamic Live Price Banner */}
                                <div className="kanha-dynamic-price-banner">
                                    <div className="dyn-banner-left">
                                        <span className="dyn-label">Estimated Budget:</span>
                                        <div className="dyn-price">
                                            ₹{priceRange[0].toLocaleString('en-IN')} – ₹{priceRange[1].toLocaleString('en-IN')}
                                        </div>
                                    </div>
                                    <div className="dyn-banner-right">
                                        <span className="dyn-tag">⚡ Factory Price</span>
                                        <span className="dyn-sub">Includes 10-Yr Guarantee</span>
                                    </div>
                                </div>

                                {/* 5. Customer Contact Info */}
                                <div className="kanha-form-row">
                                    <div className="kanha-form-group flex-1">
                                        <label>Your Name *</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Rahul Sharma"
                                            value={customerName}
                                            onChange={e => setCustomerName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="kanha-form-group flex-1">
                                        <label>WhatsApp Number *</label>
                                        <input
                                            type="tel"
                                            placeholder="e.g. 9102163272"
                                            value={customerPhone}
                                            onChange={e => setCustomerPhone(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="kanha-form-group">
                                    <label>Room Size / Custom Notes (Optional)</label>
                                    <textarea
                                        rows="2"
                                        placeholder="e.g. Room size 12x14 ft, need hydraulic storage, dark walnut shade..."
                                        value={customNotes}
                                        onChange={e => setCustomNotes(e.target.value)}
                                    />
                                </div>

                                {/* Dual Action Buttons: Instant WhatsApp + Callback Submit */}
                                <div className="kanha-custom-action-grid">
                                    <button
                                        type="button"
                                        onClick={handleWhatsAppSubmit}
                                        className="kanha-btn-wa-action"
                                    >
                                        💬 Get Instant Estimate on WhatsApp →
                                    </button>

                                    <button
                                        type="submit"
                                        className="kanha-form-submit-btn"
                                        disabled={status === "submitting"}
                                    >
                                        {status === "submitting" ? "Submitting..." : "📋 Request Callback Quote"}
                                    </button>
                                </div>

                                <AnimatePresence>
                                    {status === "whatsapp_success" && (
                                        <motion.div
                                            className="kanha-form-success"
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                        >
                                            ✅ WhatsApp opened! Our master craftsman will reply with photos & final quotation.
                                        </motion.div>
                                    )}

                                    {status === "success" && submittedData && (
                                        <motion.div
                                            className="kanha-form-success-card"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0 }}
                                        >
                                            <div className="succ-header">
                                                <span>✅ Estimate Request Received!</span>
                                                <strong>Ref #{submittedData.quoteRef}</strong>
                                            </div>
                                            <p className="succ-body">
                                                Thank you <strong>{submittedData.name}</strong>! Your estimate for <strong>{submittedData.item}</strong> (₹{submittedData.estMin.toLocaleString('en-IN')} - ₹{submittedData.estMax.toLocaleString('en-IN')}) has been sent to our Ghorasahan workshop.
                                            </p>
                                            <div className="succ-action">
                                                <button
                                                    type="button"
                                                    onClick={handleWhatsAppSubmit}
                                                    className="succ-wa-btn"
                                                >
                                                    💬 Send Details on WhatsApp for Instant Reply
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
