export default function WhyTrustUs() {
    const perks = [
        {
            title: "Master Craftsmanship",
            desc: "Years of trusted master woodworking — authentic solid wood craftsmanship.",
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M8 2v4"></path>
                    <path d="M16 2v4"></path>
                    <rect width="18" height="18" x="3" y="4" rx="2"></rect>
                    <path d="M3 10h18"></path>
                    <path d="M8 14h.01"></path>
                    <path d="M12 14h.01"></path>
                    <path d="M16 14h.01"></path>
                    <path d="M8 18h.01"></path>
                    <path d="M12 18h.01"></path>
                    <path d="M16 18h.01"></path>
                </svg>
            )
        },
        {
            title: "10-Year Guarantee",
            desc: "Structural guarantee on seasoned timber & anti-termite finish. Built for generations.",
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path>
                    <path d="m9 12 2 2 4-4"></path>
                </svg>
            )
        },
        {
            title: "Free Delivery Within 50 KM",
            desc: "100% Free doorstep delivery within 50 km range. Safe delivery across all of India.",
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path>
                    <path d="M15 18H9"></path>
                    <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"></path>
                    <circle cx="17" cy="18" r="2"></circle>
                    <circle cx="7" cy="18" r="2"></circle>
                </svg>
            )
        },
        {
            title: "50k+ Happy Families",
            desc: "Trusted by thousands of families with top ratings on Facebook & Instagram.",
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"></path>
                </svg>
            )
        }
    ]

    return (
        <section className="kanha-why-section">
            <div className="kanha-container">
                <p className="kanha-why-eyebrow">
                    WHY BIHAR TRUSTS SHREE JAISWAL
                </p>

                <div className="kanha-why-grid">
                    {perks.map((p) => (
                        <div key={p.title} className="kanha-why-card">
                            <div className="kanha-why-icon-box">
                                {p.icon}
                            </div>
                            <h3 className="kanha-why-title">{p.title}</h3>
                            <p className="kanha-why-desc">{p.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
