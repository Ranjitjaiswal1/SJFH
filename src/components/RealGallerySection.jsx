import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { REAL_GALLERY_IMAGES } from '../data/realGalleryData';

const ALBUM_CATEGORIES = [
    { id: 'all',                  label: 'All Album Pages',       icon: '📚' },
    { id: 'Pooja Mandir',         label: 'Pooja Mandir',          icon: '🛕' },
    { id: 'Executive Chairs',     label: 'Chairs & Office',       icon: '💺' },
    { id: 'Sofas & Couches',      label: 'Sofas & Living',        icon: '🛋️' },
    { id: 'Solid Wood Beds',      label: 'Solid Wood Beds',       icon: '🛏️' },
    { id: 'Dining & Tables',      label: 'Dining & Tables',       icon: '🪑' },
    { id: 'Almirahs & Wardrobes', label: 'Almirahs & Storage',    icon: '🚪' },
    { id: 'Workshop & Polishing', label: 'Workshop & Polishing',  icon: '🪵' },
    { id: 'Workshop Tour',        label: 'Live Tour Video',       icon: '🎥' },
];

export default function RealGallerySection() {
    // Album Cover state on the homepage
    const [coverIndex, setCoverIndex] = useState(0);
    const [isCoverAutoPlaying, setIsCoverAutoPlaying] = useState(true);

    // Full Album Modal state
    const [isAlbumOpen, setIsAlbumOpen] = useState(false);
    const [activeModalIndex, setActiveModalIndex] = useState(0);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [viewMode, setViewMode] = useState('reader'); // 'reader' or 'grid'
    const [isSlideshowPlaying, setIsSlideshowPlaying] = useState(false);

    const filmstripRef = useRef(null);

    // Items filtered by category for the modal
    const filteredItems = REAL_GALLERY_IMAGES.filter(item => {
        if (selectedCategory === 'all') return true;
        if (selectedCategory === 'Workshop Tour') return item.isVideo;
        return item.category === selectedCategory;
    });

    // Ensure active index stays within bounds
    const currentItem = filteredItems[activeModalIndex] || filteredItems[0] || REAL_GALLERY_IMAGES[0];
    const coverItem = REAL_GALLERY_IMAGES[coverIndex] || REAL_GALLERY_IMAGES[0];

    // Auto-advance homepage cover preview every 4.5 seconds
    useEffect(() => {
        if (!isCoverAutoPlaying || isAlbumOpen) return;
        const timer = setInterval(() => {
            setCoverIndex(prev => (prev + 1) % REAL_GALLERY_IMAGES.length);
        }, 4500);
        return () => clearInterval(timer);
    }, [isCoverAutoPlaying, isAlbumOpen]);

    // Slideshow auto-advance inside modal
    useEffect(() => {
        if (!isAlbumOpen || !isSlideshowPlaying || viewMode !== 'reader') return;
        const interval = setInterval(() => {
            setActiveModalIndex(prev => (prev + 1) % filteredItems.length);
        }, 3500);
        return () => clearInterval(interval);
    }, [isAlbumOpen, isSlideshowPlaying, filteredItems.length, viewMode]);

    // Auto-scroll active thumbnail into view in filmstrip
    useEffect(() => {
        if (!filmstripRef.current || !isAlbumOpen) return;
        const activeThumb = filmstripRef.current.querySelector(`.rg-film-thumb.active`);
        if (activeThumb) {
            activeThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    }, [activeModalIndex, isAlbumOpen]);

    // Keyboard navigation
    const handleKeyDown = useCallback((e) => {
        if (!isAlbumOpen) return;
        if (e.key === 'Escape') {
            setIsAlbumOpen(false);
            setIsSlideshowPlaying(false);
        } else if (e.key === 'ArrowRight') {
            setActiveModalIndex(prev => (prev + 1) % filteredItems.length);
        } else if (e.key === 'ArrowLeft') {
            setActiveModalIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
        } else if (e.key === ' ') {
            e.preventDefault();
            setIsSlideshowPlaying(prev => !prev);
        }
    }, [isAlbumOpen, filteredItems.length]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    // Open album at a specific item or category
    const openAlbumAt = (index = 0, category = 'all') => {
        setSelectedCategory(category);
        setActiveModalIndex(index);
        setViewMode('reader');
        setIsAlbumOpen(true);
        setIsCoverAutoPlaying(false);
    };

    // Open directly to video tour
    const openVideoTour = () => {
        const videoIdx = REAL_GALLERY_IMAGES.findIndex(i => i.isVideo);
        if (videoIdx !== -1) {
            setSelectedCategory('all');
            setActiveModalIndex(videoIdx);
            setViewMode('reader');
            setIsAlbumOpen(true);
        }
    };

    const nextCover = (e) => {
        e.stopPropagation();
        setIsCoverAutoPlaying(false);
        setCoverIndex(prev => (prev + 1) % REAL_GALLERY_IMAGES.length);
    };

    const prevCover = (e) => {
        e.stopPropagation();
        setIsCoverAutoPlaying(false);
        setCoverIndex(prev => (prev - 1 + REAL_GALLERY_IMAGES.length) % REAL_GALLERY_IMAGES.length);
    };

    const nextModal = (e) => {
        e?.stopPropagation();
        setActiveModalIndex(prev => (prev + 1) % filteredItems.length);
    };

    const prevModal = (e) => {
        e?.stopPropagation();
        setActiveModalIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
    };

    // Mini stack preview thumbnails (5 items across different categories)
    const previewStack = [
        REAL_GALLERY_IMAGES[0],
        REAL_GALLERY_IMAGES[16],
        REAL_GALLERY_IMAGES[32],
        REAL_GALLERY_IMAGES[47],
        REAL_GALLERY_IMAGES[62]
    ].filter(Boolean);

    return (
        <section className="real-gallery-section" id="real-gallery">
            <div className="rg-container">
                {/* ── Section Header ── */}
                <div className="rg-header">
                    <span className="rg-eyebrow">
                        <span className="rg-sparkle">✨</span> EXCLUSIVE WORKSHOP & SHOWROOM ARCHIVE
                    </span>
                    <h2 className="rg-title">
                        Shree Jaiswal Real Creation Album · असली कारीगरी एल्बम
                    </h2>
                    <p className="rg-desc">
                        Hamare workshop aur live showroom ki 77 asli tasveerein aur live video tour ab ek single luxury album me. 
                        Har sofa, premium MDF bed, dining table aur almirah heavy engineered board aur precision craftsmanship se bani hai.
                    </p>
                </div>

                {/* ── Single Master Album Card ── */}
                <div className="rg-single-album-card">
                    {/* Left: Interactive Album Cover & Flip Viewer */}
                    <div 
                        className="rg-album-cover-side"
                        onClick={() => openAlbumAt(coverIndex, 'all')}
                        title="Click to Open Full Album"
                    >
                        {/* Book Spine Texture Edge */}
                        <div className="rg-album-spine">
                            <span className="rg-spine-title">SHREE JAISWAL FURNITURE ALBUM · VOL I</span>
                        </div>

                        {/* Album Book Face */}
                        <div className="rg-album-book-face">
                            {/* Gold Badge */}
                            <div className="rg-album-gold-badge">
                                <span>📖 MASTER ALBUM · 77 CREATIONS</span>
                            </div>

                            {/* Main Display Preview */}
                            <div className="rg-album-preview-window">
                                {coverItem.isVideo ? (
                                    <div className="rg-album-video-preview">
                                        <div className="rg-video-play-badge">▶ Live Workshop Video</div>
                                        <img src="/real-gallery/gallery-01.jpg" alt="Workshop Video" />
                                    </div>
                                ) : (
                                    <img 
                                        src={coverItem.src} 
                                        alt={coverItem.title} 
                                        className="rg-album-cover-img"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = '/bannner.jpeg';
                                        }}
                                    />
                                )}
                                <div className="kanha-watermark">
                                    <img src="/ig_profile_logo.jpg" alt="" className="kanha-watermark-logo" />
                                    <span>SHREE JAISWAL FURNITURE HOUSE</span>
                                </div>

                                {/* Hover Prompt */}
                                <div className="rg-album-hover-prompt">
                                    <span className="rg-album-open-icon">🔍</span>
                                    <span className="rg-album-open-text">Click to Open Full Album</span>
                                </div>

                                {/* On-Cover Mini Flip Arrows */}
                                <button 
                                    className="rg-cover-arrow prev" 
                                    onClick={prevCover} 
                                    title="Previous Photo in Album"
                                    aria-label="Previous Photo"
                                >
                                    ‹
                                </button>
                                <button 
                                    className="rg-cover-arrow next" 
                                    onClick={nextCover} 
                                    title="Next Photo in Album"
                                    aria-label="Next Photo"
                                >
                                    ›
                                </button>
                            </div>

                            {/* Cover Caption Bar */}
                            <div className="rg-album-cover-caption">
                                <div className="rg-cover-item-meta">
                                    <span className="rg-cover-tag">{coverItem.category}</span>
                                    <span className="rg-cover-counter">Page #{coverIndex + 1} of 77</span>
                                </div>
                                <h4 className="rg-cover-title">{coverItem.title}</h4>
                                <p className="rg-cover-subtitle">{coverItem.subtitle}</p>
                            </div>
                        </div>
                    </div>

                    {/* Right: Album Details, Category Quick Launchers & Actions */}
                    <div className="rg-album-info-side">
                        <div className="rg-album-info-header">
                            <span className="rg-album-type-badge">📚 COMPLETE HANDCRAFTED CATALOGUE</span>
                            <h3 className="rg-album-main-title">
                                The Shree Jaiswal Real Creation Album
                            </h3>
                            <p className="rg-album-hindi-sub">
                                77 असली कारीगरी तस्वीरें एवं लाइव वर्कशॉप टूर · एक ही एल्बम में
                            </p>
                            <p className="rg-album-detail-p">
                                Hamare Ghorasahan (East Champaran, Bihar) sthit workshop floor se sidhe li gayi original tasveerein. 
                                Kisi tarah ka fake picture nahi — sab kuch 100% real premium MDF aur engineered wood ka bana hua hai.
                            </p>
                        </div>

                        {/* Trust & Spec Ribbon */}
                        <div className="rg-album-specs-grid">
                            <div className="rg-spec-box">
                                <span className="rg-spec-icon">📸</span>
                                <div>
                                    <strong>76 Real Photos</strong>
                                    <span>Sofa, Bed, Dining & Almirah</span>
                                </div>
                            </div>
                            <div className="rg-spec-box">
                                <span className="rg-spec-icon">🎥</span>
                                <div>
                                    <strong>1 Video Tour</strong>
                                    <span>Live Workshop Carving</span>
                                </div>
                            </div>
                            <div className="rg-spec-box">
                                <span className="rg-spec-icon">🪵</span>
                                <div>
                                    <strong>100% Solid Wood</strong>
                                    <span>Termite & Borer Resistant</span>
                                </div>
                            </div>
                            <div className="rg-spec-box">
                                <span className="rg-spec-icon">🚚</span>
                                <div>
                                    <strong>Free Delivery</strong>
                                    <span>Under 50 KM (All India Available)</span>
                                </div>
                            </div>
                        </div>

                        {/* Category Quick Index Pills inside the single album */}
                        <div className="rg-album-categories-section">
                            <span className="rg-album-sec-label">📁 BROWSE SECTIONS INSIDE THIS ALBUM:</span>
                            <div className="rg-album-cat-pills">
                                {ALBUM_CATEGORIES.map(cat => {
                                    const count = cat.id === 'all' 
                                        ? REAL_GALLERY_IMAGES.length 
                                        : cat.id === 'Workshop Tour'
                                        ? REAL_GALLERY_IMAGES.filter(i => i.isVideo).length
                                        : REAL_GALLERY_IMAGES.filter(i => i.category === cat.id).length;

                                    return (
                                        <button 
                                            key={cat.id}
                                            className="rg-album-pill-btn"
                                            onClick={() => openAlbumAt(0, cat.id)}
                                            title={`Open album in ${cat.label} section`}
                                        >
                                            <span className="rg-pill-icon">{cat.icon}</span>
                                            <span className="rg-pill-name">{cat.label}</span>
                                            <span className="rg-pill-count">({count})</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Stacked Preview Thumbnails */}
                        <div className="rg-album-preview-stack-row">
                            <div className="rg-stack-thumbs" onClick={() => openAlbumAt(0, 'all')}>
                                {previewStack.map((item, idx) => (
                                    <div 
                                        key={item.id} 
                                        className="rg-stack-thumb"
                                        style={{ zIndex: 10 - idx }}
                                    >
                                        <img 
                                            src={item.src} 
                                            alt={item.title} 
                                            onError={(e) => { e.target.onerror = null; e.target.src = '/bannner.jpeg'; }} 
                                        />
                                    </div>
                                ))}
                                <div className="rg-stack-plus-badge" title="View all 77 items">
                                    +72 More
                                </div>
                            </div>
                            <span className="rg-stack-label">
                                👈 Click to flip through all 77 real furniture creations
                            </span>
                        </div>

                        {/* Primary Action Buttons */}
                        <div className="rg-album-cta-row">
                            <button 
                                className="rg-album-open-main-btn"
                                onClick={() => openAlbumAt(coverIndex, 'all')}
                            >
                                📖 Open Full Album (77 Photos & Videos)
                            </button>

                            <button 
                                className="rg-album-tour-btn"
                                onClick={openVideoTour}
                            >
                                🎥 Watch Workshop Tour
                            </button>

                            <a 
                                href="https://wa.me/917004060528?text=Hello%20Shree%20Jaiswal%20Furniture%20House,%20I%20saw%20your%20Real%20Creation%20Album%20and%20want%20to%20know%20more%20details%20and%20prices!"
                                target="_blank"
                                rel="noreferrer"
                                className="rg-album-wa-btn"
                            >
                                💬 Inquire on WhatsApp
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Interactive Full-Screen Album Reader Modal ── */}
            <AnimatePresence>
                {isAlbumOpen && (
                    <div className="rg-album-modal-backdrop" onClick={() => setIsAlbumOpen(false)}>
                        <motion.div 
                            className="rg-album-modal-container"
                            onClick={(e) => e.stopPropagation()}
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ duration: 0.25 }}
                        >
                            {/* Modal Header Bar */}
                            <div className="rg-modal-header">
                                <div className="rg-modal-header-left">
                                    <span className="rg-modal-album-badge">📖 MASTER ALBUM</span>
                                    <h3 className="rg-modal-album-title">
                                        Shree Jaiswal Real Creation Album
                                    </h3>
                                    <span className="rg-modal-page-indicator">
                                        Item {activeModalIndex + 1} of {filteredItems.length}
                                    </span>
                                </div>

                                {/* Modal Filter Tabs */}
                                <div className="rg-modal-filter-row">
                                    {ALBUM_CATEGORIES.map(cat => (
                                        <button
                                            key={cat.id}
                                            className={`rg-modal-filter-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                                            onClick={() => {
                                                setSelectedCategory(cat.id);
                                                setActiveModalIndex(0);
                                            }}
                                        >
                                            <span>{cat.icon}</span>
                                            <span>{cat.label}</span>
                                        </button>
                                    ))}
                                </div>

                                <div className="rg-modal-header-right">
                                    {/* Auto-play toggle */}
                                    {viewMode === 'reader' && (
                                        <button 
                                            className={`rg-modal-tool-btn ${isSlideshowPlaying ? 'active' : ''}`}
                                            onClick={() => setIsSlideshowPlaying(prev => !prev)}
                                            title={isSlideshowPlaying ? 'Pause Slideshow' : 'Start Auto Slideshow'}
                                        >
                                            {isSlideshowPlaying ? '⏸ Pause' : '▶ Auto-Play'}
                                        </button>
                                    )}

                                    {/* View Mode Toggle: Reader vs Grid */}
                                    <button 
                                        className="rg-modal-tool-btn"
                                        onClick={() => setViewMode(prev => prev === 'reader' ? 'grid' : 'reader')}
                                        title={viewMode === 'reader' ? 'Switch to All 77 Grid' : 'Switch to Page Reader'}
                                    >
                                        {viewMode === 'reader' ? '⊞ All 77 Grid' : '📖 Page View'}
                                    </button>

                                    {/* Close Button */}
                                    <button 
                                        className="rg-modal-close-btn"
                                        onClick={() => setIsAlbumOpen(false)}
                                        title="Close Album (Esc)"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>

                            {/* Modal Main Content: Reader View vs Grid View */}
                            {viewMode === 'reader' ? (
                                <div className="rg-modal-reader-stage">
                                    {/* Flip Navigation Arrows */}
                                    <button 
                                        className="rg-reader-arrow prev" 
                                        onClick={prevModal}
                                        title="Previous Item (Left Arrow)"
                                    >
                                        ‹
                                    </button>
                                    <button 
                                        className="rg-reader-arrow next" 
                                        onClick={nextModal}
                                        title="Next Item (Right Arrow)"
                                    >
                                        ›
                                    </button>

                                    {/* Media Frame */}
                                    <div className="rg-reader-media-frame">
                                        {currentItem?.isVideo ? (
                                            <div className="rg-reader-video-wrapper">
                                                <video 
                                                    src={currentItem.src}
                                                    controls
                                                    autoPlay
                                                    className="rg-reader-video"
                                                />
                                            </div>
                                        ) : (
                                            <img 
                                                src={currentItem?.src} 
                                                alt={currentItem?.title}
                                                className="rg-reader-img"
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = '/bannner.jpeg';
                                                }}
                                            />
                                        )}
                                        <div className="kanha-watermark">
                                            <img src="/ig_profile_logo.jpg" alt="" className="kanha-watermark-logo" />
                                            <span>SHREE JAISWAL FURNITURE HOUSE</span>
                                        </div>
                                    </div>

                                    {/* Item Caption & Action Ribbon */}
                                    <div className="rg-reader-caption-bar">
                                        <div className="rg-reader-info">
                                            <div className="rg-reader-badges">
                                                <span className="rg-reader-cat-tag">
                                                    {currentItem?.category || 'Handcrafted'}
                                                </span>
                                                <span className="rg-reader-id-pill">
                                                    Album Item #{currentItem?.id} of {REAL_GALLERY_IMAGES.length}
                                                </span>
                                                <span className="rg-reader-wood-tag">
                                                    🪵 Premium Seasoned MDF & Wood
                                                </span>
                                            </div>
                                            <h4 className="rg-reader-title">{currentItem?.title}</h4>
                                            <p className="rg-reader-subtitle">{currentItem?.subtitle}</p>
                                        </div>

                                        <div className="rg-reader-actions">
                                            <a 
                                                href={`https://wa.me/919102163272?text=Hello%20Shree%20Jaiswal%20Furniture%20House,%20I%20am%20viewing%20Item%20#${currentItem?.id}%20(${encodeURIComponent(currentItem?.title || '')})%20in%20your%20Real%20Creation%20Album%20and%20want%20to%20know%20the%20price%20and%20delivery%20details!`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="rg-reader-wa-btn"
                                            >
                                                💬 Inquire on WhatsApp
                                            </a>
                                        </div>
                                    </div>

                                    {/* Bottom Filmstrip Thumbnail Reel */}
                                    <div className="rg-modal-filmstrip-strip" ref={filmstripRef}>
                                        <div className="rg-filmstrip-track">
                                            {filteredItems.map((item, idx) => (
                                                <button
                                                    key={item.id}
                                                    className={`rg-film-thumb ${idx === activeModalIndex ? 'active' : ''}`}
                                                    onClick={() => setActiveModalIndex(idx)}
                                                    title={`Jump to #${item.id}: ${item.title}`}
                                                >
                                                    {item.isVideo ? (
                                                        <div className="rg-film-video-badge">▶</div>
                                                    ) : (
                                                        <img 
                                                            src={item.src} 
                                                            alt={item.title} 
                                                            loading="lazy" 
                                                            onError={(e) => { e.target.onerror = null; e.target.src = '/bannner.jpeg'; }} 
                                                        />
                                                    )}
                                                    <span className="rg-film-num">#{item.id}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                /* Modal Grid View: All Items in Current Category */
                                <div className="rg-modal-grid-view">
                                    <div className="rg-modal-grid-header">
                                        <h4>Viewing All {filteredItems.length} Items in this Album Section</h4>
                                        <p>Click on any photo or video below to open it in full page view.</p>
                                    </div>
                                    <div className="rg-modal-cards-grid">
                                        {filteredItems.map((item, idx) => (
                                            <div 
                                                key={item.id}
                                                className="rg-modal-card"
                                                onClick={() => {
                                                    setActiveModalIndex(idx);
                                                    setViewMode('reader');
                                                }}
                                            >
                                                <div className="rg-modal-card-img-wrap">
                                                    {item.isVideo ? (
                                                        <div className="rg-card-video-thumb">
                                                            <span>▶ Tour Video</span>
                                                            <img src="/real-gallery/gallery-01.jpg" alt="Tour Video" />
                                                        </div>
                                                    ) : (
                                                        <img 
                                                            src={item.src} 
                                                            alt={item.title} 
                                                            loading="lazy" 
                                                            onError={(e) => { e.target.onerror = null; e.target.src = '/bannner.jpeg'; }} 
                                                        />
                                                    )}
                                                    <span className="rg-modal-card-id">#{item.id}</span>
                                                </div>
                                                <div className="rg-modal-card-info">
                                                    <span className="rg-modal-card-cat">{item.category}</span>
                                                    <h5 className="rg-modal-card-title">{item.title}</h5>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </section>
    );
}
