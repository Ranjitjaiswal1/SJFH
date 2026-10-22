import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { FALLBACK_PRODUCTS } from '../data/fallbackProducts'
import API from '../api'

// ── Gentle Web Audio chime synthesizer (zero asset dependencies) ─────
function playChime(type = 'receive') {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext
        if (!AudioCtx) return
        const ctx = new AudioCtx()
        const now = ctx.currentTime
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.connect(gain)
        gain.connect(ctx.destination)

        if (type === 'receive') {
            osc.frequency.setValueAtTime(587.33, now) // D5
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.12) // A5
            gain.gain.setValueAtTime(0.08, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
            osc.start(now)
            osc.stop(now + 0.28)
        } else {
            osc.frequency.setValueAtTime(440, now)
            osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.08)
            gain.gain.setValueAtTime(0.06, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
            osc.start(now)
            osc.stop(now + 0.2)
        }
    } catch {
        // AudioContext autoplay restrictions are handled silently
    }
}

// ── Quick Suggestion Chips ───────────────────────────────────────────
const SUGGESTION_CHIPS = [
    { label: '🛏️ Best Hydraulic Beds', query: 'Show me your best hydraulic storage beds' },
    { label: '🪑 Boss Revolving Chairs', query: 'Boss and executive revolving chairs' },
    { label: '🛋️ Luxury Sofa Sets', query: 'Designer living room sofa sets' },
    { label: '🚚 Delivery & Areas', query: 'Delivery time and shipping charges' },
    { label: '🎁 Today\'s Offers & EMI', query: 'Any discount offers and EMI options?' },
    { label: '🎨 Custom Furniture', query: 'Can I order custom size furniture?' },
    { label: '📍 Showroom Address', query: 'Where is your showroom located?' },
    { label: '📞 Talk to Human', query: 'I want to talk to showroom owner' }
]

// ── Initial Greeting ──────────────────────────────────────────────────
const INITIAL_MESSAGE = {
    id: 'msg_welcome',
    sender: 'bot',
    text: "Namaste! 🙏 Main **SJFH AI** hoon — Shree Jaiswal Furniture House ka Smart Furniture & Interior Specialist.\n\nAapke ghar ya office ke liye luxury beds, designer sofas, revolving chairs, almirahs ya custom furniture dekhne me main aapki kya madad kar sakta hoon?",
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    quickReplies: [
        '🛏️ Best Hydraulic Beds',
        '🪑 Boss Revolving Chairs',
        '🛋️ Luxury Sofas',
        '🚚 Delivery Timeline',
        '🎁 Today\'s Offers'
    ]
}

export default function AIChatbot() {
    const navigate = useNavigate()
    const [isOpen, setIsOpen] = useState(false)
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const [hasUnread, setHasUnread] = useState(true)
    const [showWelcomeBubble, setShowWelcomeBubble] = useState(false)
    const [soundEnabled, setSoundEnabled] = useState(true)
    const [liveProducts, setLiveProducts] = useState(FALLBACK_PRODUCTS)

    // Persist messages in sessionStorage for seamless multi-page browsing
    const [messages, setMessages] = useState(() => {
        try {
            const saved = sessionStorage.getItem('sjfh_ai_chat_messages')
            return saved ? JSON.parse(saved) : [INITIAL_MESSAGE]
        } catch {
            return [INITIAL_MESSAGE]
        }
    })

    const messagesEndRef = useRef(null)

    // Load active products from API if available
    useEffect(() => {
        let isMounted = true
        API.get('/products')
            .then(res => {
                if (isMounted && Array.isArray(res.data) && res.data.length > 0) {
                    setLiveProducts(res.data)
                }
            })
            .catch(() => {
                // Fallback to FALLBACK_PRODUCTS
            })
        return () => { isMounted = false }
    }, [])

    // Show friendly floating tooltip after 3.5 seconds on first visit
    useEffect(() => {
        const timer = setTimeout(() => {
            const hasSeen = sessionStorage.getItem('sjfh_ai_bubble_dismissed')
            if (!hasSeen && !isOpen) {
                setShowWelcomeBubble(true)
            }
        }, 3500)
        return () => clearTimeout(timer)
    }, [isOpen])

    // Save messages to sessionStorage
    useEffect(() => {
        try {
            sessionStorage.setItem('sjfh_ai_chat_messages', JSON.stringify(messages))
        } catch {}
    }, [messages])

    // Auto-scroll to bottom of messages
    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
        }
    }, [messages, isTyping, isOpen])

    // Clear / Reset Chat
    const handleReset = () => {
        setMessages([INITIAL_MESSAGE])
        try {
            sessionStorage.removeItem('sjfh_ai_chat_messages')
        } catch {}
    }

    // Toggle Chat
    const toggleChat = () => {
        setIsOpen(!isOpen)
        setShowWelcomeBubble(false)
        setHasUnread(false)
        try {
            sessionStorage.setItem('sjfh_ai_bubble_dismissed', 'true')
        } catch {}
    }

    // ── Smart AI Query Matching & Catalog Retrieval Engine ────────────
    const generateBotResponse = useCallback((userQuery) => {
        const q = userQuery.toLowerCase().trim()
        const catalog = Array.isArray(liveProducts) && liveProducts.length > 0 ? liveProducts : FALLBACK_PRODUCTS

        // 1. GREETINGS & CASUAL HELLOS
        if (/^(hi|hello|hey|namaste|pranam|halo|hola|good morning|good evening)/i.test(q)) {
            return {
                text: "Namaste! 🙏 Shree Jaiswal Furniture House me aapka swagat hai. Main aapke room ke liye best furniture chunne me madad kar sakta hoon.\n\nAap kis cheez ki talash me hain — **Beds**, **Sofas**, **Office Chairs**, **Almirahs**, ya **Custom Interior Furniture**?",
                quickReplies: ['🛏️ Best Beds', '🛋️ Sofas', '🪑 Revolving Chairs', '📍 Showroom Location']
            }
        }

        // 2. LOCATION, SHOWROOM & ADDRESS
        if (q.includes('address') || q.includes('location') || q.includes('kahan') || q.includes('showroom') || q.includes('shop') || q.includes('dukan') || q.includes('motihari') || q.includes('ghorasahan') || q.includes('timing') || q.includes('map')) {
            return {
                text: "📍 **Shree Jaiswal Furniture House Showroom Details:**\n\n• **Location:** Main Road, Near Ghorasahan Railway Station / Bus Stand, Ghorasahan, Motihari, East Champaran, Bihar — 845303.\n• **Showroom Timings:** 9:00 AM to 9:00 PM (Monday se Sunday, All 7 Days Open).\n• **Showroom Highlights:** 10,000+ sq.ft display area jahan aap beds, luxury velvet sofas aur boss chairs ko live inspect aur test kar sakte hain!",
                actions: [
                    { label: '📍 View on Google Maps', url: 'https://maps.google.com/?q=Shree+Jaiswal+Furniture+House+Ghorasahan+Motihari' },
                    { label: '📞 Call Showroom: 9102163272', url: 'tel:+919102163272' }
                ],
                quickReplies: ['🚚 Delivery Areas', '🛏️ Best Beds', '🎁 Current Offers']
            }
        }

        // 3. DELIVERY, SHIPPING & DISTRICTS
        if (q.includes('delivery') || q.includes('shipping') || q.includes('transport') || q.includes('pahunch') || q.includes('kitne din') || q.includes('charges') || q.includes('bihar') || q.includes('patna') || q.includes('muzaffarpur')) {
            return {
                text: "🚚 **Delivery & Shipping Policy:**\n\n• **Timeline:** 2-5 working days me aapke doorstep tak safe delivery hoti hai.\n• **Coverage:** Poore Bihar ke sabhi 38 districts (Motihari, Bettiah, Muzaffarpur, Patna, Sitamarhi, Sheohar, Darbhanga, Gopalganj, Siwan, Chhapra, etc.) aur nearby Nepal border regions me delivery available hai.\n• **Free Delivery:** Showroom se 50 km radius me **100% Free Doorstep Delivery** hai! Baki locations ke liye minimum subsidized transport charges lagte hain.\n• **Packaging:** Har furniture piece multi-layer bubble wrap aur heavy-duty corner cardboard guards ke saath dispatch hota hai taaki koi scratch na lage.",
                actions: [
                    { label: '💬 Confirm Delivery to Your Pincode on WhatsApp', url: `https://wa.me/919102163272?text=${encodeURIComponent('Hello Shree Jaiswal Furniture, I want to check delivery timeline and charges for my pincode.')}` }
                ],
                quickReplies: ['🛏️ View Beds', '🎁 Any Offers?', '📍 Showroom Address']
            }
        }

        // 4. OFFERS, DISCOUNTS & EMI
        if (q.includes('offer') || q.includes('discount') || q.includes('coupon') || q.includes('emi') || q.includes('deal') || q.includes('sasta') || q.includes('kam price') || q.includes('sale') || q.includes('wedding')) {
            const offerProducts = catalog.filter(p => p.originalPrice > p.price).slice(0, 3)
            return {
                text: "🎁 **Today's Festive & Factory-Direct Offers:**\n\n• **Factory Direct Pricing:** Market retail showrooms se **30% se 45% tak seedhe bachat** kyunki hum direct manufacturer hain!\n• **0% No-Cost EMI:** Bajaj Finserv, Credit Cards aur Debit Cards par aasan EMI suvidha uplabdh hai.\n• **Free Assembly:** Ghar par free installation aur unboxing hamari delivery team karti hai.\n• **Wedding / Ghar Pravesh Package:** Full bedroom set par special extra 5% instant cashback!",
                products: offerProducts,
                actions: [
                    { label: '🔥 View All Festive Offers Page', path: '/offers' }
                ],
                quickReplies: ['🛏️ Hydraulic Beds', '🛋️ Sofa Offers', '💬 WhatsApp Special Price']
            }
        }

        // 5. WOOD QUALITY, MATERIAL & 10-YEAR WARRANTY
        if (q.includes('wood') || q.includes('lakdi') || q.includes('material') || q.includes('mdf') || q.includes('hdhmr') || q.includes('sagwan') || q.includes('teak') || q.includes('sheesham') || q.includes('termite') || q.includes('deemak') || q.includes('warranty') || q.includes('guarantee')) {
            return {
                text: "🛡️ **Material Quality & 10-Year Guarantee:**\n\n• **Action Tesa HDHMR & Solid Wood:** Hum high-density water-resistant HDHMR aur Grade-A Solid Wood (Teak / Sagwan / Sheesham) use karte hain jo saalon-saal majboot rehta hai.\n• **100% Termite & Borer Proof:** Sabhi boards pre-treated anti-termite chemical seal ke saath aate hain.\n• **Heavy Hydraulic Pumps:** Storage beds me 120kg-150kg pressure rated gas-lift hydraulics lagte hain, jisse lift karna behad aasan aur silent hota hai.\n• **10-Year Comprehensive Warranty:** Structural integrity aur hardware par 10 saal ki replacement warranty milti hai.",
                actions: [
                    { label: '🔍 Learn More in About Us', path: '/about' }
                ],
                quickReplies: ['🛏️ Hydraulic Beds', '🎨 Custom Wood Furniture', '📍 Showroom Location']
            }
        }

        // 6. CUSTOM FURNITURE
        if (q.includes('custom') || q.includes('order pe') || q.includes('size') || q.includes('dimension') || q.includes('color') || q.includes('fabric') || q.includes('design') || q.includes('banwana')) {
            return {
                text: "🎨 **Custom Furniture Manufacturing:**\n\nHanji! Aap apne room ke exact size, matching color aur pasandida fabric ke hisab se customized furniture banwa sakte hain:\n\n• **Bed Size:** King (6x6.5 ft), Queen (5x6.5 ft), ya customized dimensions.\n• **Fabric Choices:** Royal Velvet, Leatherette, Suede, ya Heavy Jute.\n• **Storage:** Hydraulic lift-up storage, sliding drawers, ya box storage.\n• **Wardrobes & Kitchens:** Custom 3-door, 4-door, ya floor-to-ceiling modular designs.",
                actions: [
                    { label: '📐 Open Custom Furniture Studio', path: '/#custom-furniture' },
                    { label: '💬 Share Your Design on WhatsApp', url: `https://wa.me/919102163272?text=${encodeURIComponent('Hello Shree Jaiswal Furniture, I want to customize a furniture design according to my room dimensions. Please consult me.')}` }
                ],
                quickReplies: ['🛏️ Beds Under 40k', '🛋️ Sofa Designs', '📞 Talk to Owner']
            }
        }

        // 7. ORDER TRACKING & STATUS
        if (q.includes('track') || q.includes('mera order') || q.includes('order status') || q.includes('status') || q.includes('dispatch') || q.includes('ord-')) {
            return {
                text: "📦 **Order Tracking & Dispatch Helpline:**\n\n• Aap apne registered mobile number ya Order ID se humari **Orders Page** par live status dekh sakte hain.\n• Immediate dispatch update ke liye aap hamari dispatch logistics team se direct WhatsApp par connect kar sakte hain.",
                actions: [
                    { label: '📋 View My Orders', path: '/orders' },
                    { label: '💬 Track with Dispatch on WhatsApp', url: `https://wa.me/919102163272?text=${encodeURIComponent('Hello Logistics, I want to track my order status. Please check dispatch update.')}` }
                ],
                quickReplies: ['🛏️ View Catalog', '📍 Showroom Details']
            }
        }

        // 8. TALK TO HUMAN / OWNER
        if (q.includes('human') || q.includes('owner') || q.includes('malik') || q.includes('manager') || q.includes('phone') || q.includes('call') || q.includes('number') || q.includes('contact') || q.includes('whatsapp')) {
            return {
                text: "📞 **Showroom Manager & Founder Direct Contact:**\n\n• **Direct Phone / WhatsApp:** +91 9102163272 / +91 7004060528\n• **Showroom:** Shree Jaiswal Furniture House, Ghorasahan, Motihari.\n• Aap seedhe WhatsApp par photo bhej kar ya call karke best price deal aur direct consultation le sakte hain!",
                actions: [
                    { label: '💬 Chat on WhatsApp Now', url: 'https://wa.me/919102163272?text=Hello%20Shree%20Jaiswal%20Furniture%2C%20I%20am%20chatting%20from%20the%20website%20and%20want%20to%20talk%20to%20the%20manager.' },
                    { label: '📞 Call Directly: +91 9102163272', url: 'tel:+919102163272' }
                ],
                quickReplies: ['🛏️ Best Beds', '🎁 Current Offers', '📍 Showroom Map']
            }
        }

        // 9. PRODUCT SEARCH IN CATALOG (Beds, Chairs, Sofas, Almirahs, Dining, Mandir, etc.)
        let matchedCategory = null
        if (q.includes('bed') || q.includes('palang') || q.includes('cot') || q.includes('hydraulic') || q.includes('king') || q.includes('queen') || q.includes('mattress')) {
            matchedCategory = 'Bed'
        } else if (q.includes('chair') || q.includes('kursi') || q.includes('boss') || q.includes('revolving') || q.includes('office') || q.includes('ergonomic') || q.includes('stool')) {
            matchedCategory = 'Chair'
        } else if (q.includes('sofa') || q.includes('couch') || q.includes('re发展') || q.includes('living room') || q.includes('velvet')) {
            matchedCategory = 'Sofa'
        } else if (q.includes('almirah') || q.includes('wardrobe') || q.includes('almari') || q.includes('closet')) {
            matchedCategory = 'Almirah'
        } else if (q.includes('dining') || q.includes('table') || q.includes('mez') || q.includes('dinning')) {
            matchedCategory = 'Dining'
        } else if (q.includes('mandir') || q.includes('temple') || q.includes('pooja')) {
            matchedCategory = 'Mandir'
        } else if (q.includes('dressing') || q.includes('mirror') || q.includes('shringar')) {
            matchedCategory = 'Dressing'
        }

        // Budget filters
        const budgetMatch = q.match(/(under|below|less than|budget|upto|se kam)\s*(?:rs\.?|inr|₹)?\s*(\d+)/i)
        const budgetLimit = budgetMatch ? parseInt(budgetMatch[2], 10) : null

        let matchedItems = []
        if (matchedCategory) {
            matchedItems = catalog.filter(p => p.category?.toLowerCase() === matchedCategory.toLowerCase())
        } else {
            // Keyword text search across name and desc
            const terms = q.split(/\s+/).filter(t => t.length > 2)
            matchedItems = catalog.filter(p => {
                const searchStr = `${p.name} ${p.desc} ${p.category}`.toLowerCase()
                return terms.some(t => searchStr.includes(t))
            })
        }

        if (budgetLimit && matchedItems.length > 0) {
            const budgetFiltered = matchedItems.filter(p => p.price <= budgetLimit)
            if (budgetFiltered.length > 0) matchedItems = budgetFiltered
        }

        if (matchedItems.length > 0) {
            const topItems = matchedItems.slice(0, 3)
            const catTitle = matchedCategory || 'Furniture'
            return {
                text: `✨ Humare collection me se aapke liye top **${catTitle}** recommendations:\n\nSabhi pieces 100% genuine quality, termite-treated wood aur factory direct price me hain:`,
                products: topItems,
                actions: [
                    { label: `🛒 Explore All ${catTitle}s in Shop`, path: `/shop?category=${matchedCategory || 'All'}` }
                ],
                quickReplies: ['🚚 Check Delivery', '🎁 Any Discounts?', '📐 Custom Size Possible?']
            }
        }

        // 10. DEFAULT INTELLIGENT FALLBACK
        return {
            text: "Main aapka question samajh raha hoon! Aap hamare showroom par aakar ya seedhe WhatsApp par hamare furniture expert se baat kar sakte hain.\n\nAap niche diye gaye topics me se chun sakte hain ya mujhe batayein ki aap kis furniture product ki talash kar rahe hain:",
            quickReplies: [
                '🛏️ Best Hydraulic Beds',
                '🪑 Boss Revolving Chairs',
                '🛋️ Luxury Sofas',
                '🚚 Delivery Details',
                '📍 Showroom Location'
            ]
        }
    }, [liveProducts])

    // Send a message
    const handleSend = (textToSend) => {
        const queryText = (typeof textToSend === 'string' ? textToSend : input).trim()
        if (!queryText) return

        const userMsg = {
            id: 'msg_' + Date.now(),
            sender: 'user',
            text: queryText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }

        setMessages(prev => [...prev, userMsg])
        setInput('')
        setIsTyping(true)

        if (soundEnabled) playChime('send')

        // Simulate natural typing delay (450ms - 800ms)
        const delay = Math.min(800, Math.max(450, queryText.length * 15))
        setTimeout(() => {
            const botReplyData = generateBotResponse(queryText)
            const botMsg = {
                id: 'msg_bot_' + Date.now(),
                sender: 'bot',
                text: botReplyData.text,
                products: botReplyData.products || [],
                actions: botReplyData.actions || [],
                quickReplies: botReplyData.quickReplies || [],
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }

            setMessages(prev => [...prev, botMsg])
            setIsTyping(false)

            if (soundEnabled) playChime('receive')
        }, delay)
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend(input)
        }
    }

    // Format bold markdown (**text**) into strong tags safely
    const renderFormattedText = (rawText) => {
        if (!rawText) return null
        const lines = rawText.split('\n')
        return lines.map((line, idx) => {
            // Replace **bold** with strong
            const parts = line.split(/(\*\*.*?\*\*)/g)
            return (
                <p key={idx} className="ai-chat-text-line">
                    {parts.map((p, i) => {
                        if (p.startsWith('**') && p.endsWith('**')) {
                            return <strong key={i} className="ai-chat-bold">{p.slice(2, -2)}</strong>
                        }
                        return p
                    })}
                </p>
            )
        })
    }

    return (
        <div className="ai-chatbot-root">
            {/* ── Floating Welcome Tooltip Bubble ── */}
            <AnimatePresence>
                {showWelcomeBubble && !isOpen && (
                    <motion.div
                        className="ai-welcome-bubble"
                        initial={{ opacity: 0, y: 15, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9, y: 10 }}
                        onClick={toggleChat}
                    >
                        <div className="ai-welcome-avatar">👑</div>
                        <div className="ai-welcome-content">
                            <span className="ai-welcome-title">SJFH AI Advisor</span>
                            <span className="ai-welcome-desc">👋 Namaste! Furniture ke best deals & bed designs dekhna chahte hain?</span>
                        </div>
                        <button
                            type="button"
                            className="ai-welcome-close"
                            onClick={(e) => { e.stopPropagation(); setShowWelcomeBubble(false) }}
                            aria-label="Dismiss message"
                        >
                            ✕
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Floating Launcher FAB ── */}
            <motion.button
                type="button"
                className={`ai-fab-btn ${isOpen ? 'active' : ''}`}
                onClick={toggleChat}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Open AI Furniture Advisor"
                title="Ask SJFH AI Furniture Specialist"
            >
                {isOpen ? (
                    <span className="ai-fab-close-icon">✕</span>
                ) : (
                    <>
                        <span className="ai-fab-sparkle">✨</span>
                        <span className="ai-fab-icon">🤖</span>
                        <span className="ai-fab-label">Ask AI</span>
                        {hasUnread && <span className="ai-fab-badge">1</span>}
                        <span className="ai-fab-pulse" aria-hidden="true" />
                    </>
                )}
            </motion.button>

            {/* ── Main Chatbot Window ── */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Mobile Backdrop for clean focus */}
                        <motion.div
                            className="ai-chat-backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                        />

                        <motion.div
                            className="ai-chat-window"
                            initial={{ opacity: 0, scale: 0.92, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.92, y: 30 }}
                            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
                        >
                            {/* Window Header */}
                            <div className="ai-chat-header">
                                <div className="ai-header-left">
                                    <div className="ai-avatar-badge">
                                        <span className="ai-avatar-icon">👑</span>
                                        <span className="ai-online-dot" />
                                    </div>
                                    <div className="ai-header-info">
                                        <div className="ai-bot-name-row">
                                            <h3 className="ai-bot-title">SJFH AI</h3>
                                            <span className="ai-badge-pro">Advisor</span>
                                        </div>
                                        <p className="ai-bot-status">● Online · Shree Jaiswal Furniture Specialist</p>
                                    </div>
                                </div>

                                <div className="ai-header-actions">
                                    <button
                                        type="button"
                                        className="ai-header-icon-btn"
                                        onClick={() => setSoundEnabled(!soundEnabled)}
                                        title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                                        aria-label="Toggle sound"
                                    >
                                        {soundEnabled ? '🔔' : '🔕'}
                                    </button>
                                    <button
                                        type="button"
                                        className="ai-header-icon-btn"
                                        onClick={handleReset}
                                        title="Clear conversation"
                                        aria-label="Clear chat"
                                    >
                                        🔄
                                    </button>
                                    <button
                                        type="button"
                                        className="ai-header-icon-btn close"
                                        onClick={() => setIsOpen(false)}
                                        title="Close chat"
                                        aria-label="Close chat"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>

                            {/* Trust Highlight Strip */}
                            <div className="ai-trust-strip">
                                <span>⚡ 10-Yr Warranty</span>
                                <span>·</span>
                                <span>🚚 Fast Bihar Delivery</span>
                                <span>·</span>
                                <span>💰 Factory Direct Rates</span>
                            </div>

                            {/* Messages Container */}
                            <div className="ai-messages-container">
                                {messages.map((m) => (
                                    <motion.div
                                        key={m.id}
                                        className={`ai-message-row ${m.sender === 'user' ? 'user' : 'bot'}`}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        {m.sender === 'bot' && (
                                            <div className="ai-msg-avatar">👑</div>
                                        )}

                                        <div className="ai-msg-bubble-wrap">
                                            <div className="ai-msg-bubble">
                                                {renderFormattedText(m.text)}

                                                {/* Recommended Products Carousel / Grid */}
                                                {Array.isArray(m.products) && m.products.length > 0 && (
                                                    <div className="ai-products-grid">
                                                        {m.products.map(p => (
                                                            <div key={p._id} className="ai-product-card">
                                                                <div className="ai-prod-img-wrap">
                                                                    <img src={p.img || p.images?.[0] || '/bannner.jpeg'} alt={p.name} />
                                                                    <span className="ai-prod-cat">{p.category}</span>
                                                                    {p.originalPrice > p.price && (
                                                                        <span className="ai-prod-discount">
                                                                            {Math.round((1 - p.price / p.originalPrice) * 100)}% OFF
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="ai-prod-details">
                                                                    <h4 className="ai-prod-name" title={p.name}>{p.name}</h4>
                                                                    <div className="ai-prod-price-row">
                                                                        <span className="ai-prod-price">₹{Number(p.price).toLocaleString()}</span>
                                                                        {p.originalPrice > p.price && (
                                                                            <span className="ai-prod-oprice">₹{Number(p.originalPrice).toLocaleString()}</span>
                                                                        )}
                                                                    </div>
                                                                    <div className="ai-prod-actions">
                                                                        <button
                                                                            type="button"
                                                                            className="ai-btn-view"
                                                                            onClick={() => {
                                                                                setIsOpen(false)
                                                                                navigate(`/product/${p._id}`)
                                                                            }}
                                                                        >
                                                                            👁️ View Product
                                                                        </button>
                                                                        <a
                                                                            href={`https://wa.me/919102163272?text=${encodeURIComponent(`Hello Shree Jaiswal Furniture! I am interested in ${p.name} (Price: ₹${p.price}). Please share more details and photos.`)}`}
                                                                            target="_blank"
                                                                            rel="noreferrer"
                                                                            className="ai-btn-wa"
                                                                            title="Ask on WhatsApp"
                                                                        >
                                                                            💬 WhatsApp
                                                                        </a>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Action Buttons */}
                                                {Array.isArray(m.actions) && m.actions.length > 0 && (
                                                    <div className="ai-actions-row">
                                                        {m.actions.map((act, i) => (
                                                            act.path ? (
                                                                <button
                                                                    key={i}
                                                                    type="button"
                                                                    className="ai-action-btn"
                                                                    onClick={() => {
                                                                        setIsOpen(false)
                                                                        navigate(act.path)
                                                                    }}
                                                                >
                                                                    {act.label} →
                                                                </button>
                                                            ) : (
                                                                <a
                                                                    key={i}
                                                                    href={act.url}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="ai-action-btn external"
                                                                >
                                                                    {act.label} ↗
                                                                </a>
                                                            )
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <span className="ai-msg-time">{m.timestamp}</span>

                                            {/* Quick Replies below latest message */}
                                            {Array.isArray(m.quickReplies) && m.quickReplies.length > 0 && (
                                                <div className="ai-quick-replies">
                                                    {m.quickReplies.map((qr, i) => (
                                                        <button
                                                            key={i}
                                                            type="button"
                                                            className="ai-chip-btn"
                                                            onClick={() => handleSend(qr)}
                                                        >
                                                            {qr}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}

                                {/* Animated Typing Indicator */}
                                {isTyping && (
                                    <div className="ai-message-row bot typing">
                                        <div className="ai-msg-avatar">👑</div>
                                        <div className="ai-typing-bubble">
                                            <span className="ai-dot" />
                                            <span className="ai-dot" />
                                            <span className="ai-dot" />
                                        </div>
                                    </div>
                                )}

                                <div ref={messagesEndRef} />
                            </div>

                            {/* Suggestion Chips Horizontal Bar */}
                            <div className="ai-chips-scroll-bar">
                                {SUGGESTION_CHIPS.map((chip, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        className="ai-scroll-chip"
                                        onClick={() => handleSend(chip.query)}
                                    >
                                        {chip.label}
                                    </button>
                                ))}
                            </div>

                            {/* Chat Input Bar */}
                            <div className="ai-chat-input-bar">
                                <input
                                    type="text"
                                    className="ai-chat-input"
                                    placeholder="Type furniture question (e.g. bed, chair, offers)..."
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    autoFocus
                                />
                                <button
                                    type="button"
                                    className={`ai-send-btn ${input.trim() ? 'active' : ''}`}
                                    onClick={() => handleSend(input)}
                                    disabled={!input.trim() || isTyping}
                                    aria-label="Send query"
                                    title="Send Message"
                                >
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                                    </svg>
                                </button>
                            </div>

                            <div className="ai-chat-footer-branding">
                                <span>Powered by <strong>Shree Jaiswal Furniture House AI</strong> · Direct Factory Support</span>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    )
}
