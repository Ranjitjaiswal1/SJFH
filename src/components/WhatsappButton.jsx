export default function WhatsappButton() {
    const waUrl = "https://wa.me/919102163272?text=Hi!%20I'm%20interested%20in%20your%20furniture.%20Could%20you%20share%20your%20latest%20collection%20and%20prices%3F%0A%0Aref%3Aweb%2Ffab"

    return (
        <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="kanha-wa-fab group"
        >
            <span aria-hidden="true" className="kanha-wa-pulse"></span>
            <span aria-hidden="true" className="kanha-wa-tooltip">
                Chat with us
            </span>
            <span className="kanha-wa-icon-circle">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 32 32"
                    className="kanha-wa-svg"
                    aria-hidden="true"
                >
                    <path d="M16 2C8.268 2 2 8.268 2 16c0 2.477.668 4.796 1.832 6.783L2 30l7.438-1.793A13.938 13.938 0 0 0 16 30c7.732 0 14-6.268 14-14S23.732 2 16 2zm0 25.6a11.55 11.55 0 0 1-5.928-1.629l-.424-.252-4.41 1.064 1.1-4.277-.277-.44A11.536 11.536 0 0 1 4.4 16C4.4 9.592 9.592 4.4 16 4.4S27.6 9.592 27.6 16 22.408 27.6 16 27.6zm6.325-8.617c-.347-.174-2.053-1.013-2.372-1.129-.319-.116-.551-.174-.784.174-.232.347-.9 1.129-1.103 1.362-.203.232-.406.26-.753.087-.347-.174-1.464-.54-2.787-1.72-1.03-.92-1.725-2.056-1.927-2.403-.203-.347-.021-.535.152-.708.156-.156.347-.406.52-.609.174-.203.232-.347.347-.58.116-.232.058-.435-.029-.609-.087-.174-.784-1.89-1.074-2.587-.282-.68-.57-.587-.784-.598l-.667-.011a1.279 1.279 0 0 0-.928.435c-.319.347-1.217 1.19-1.217 2.9s1.245 3.363 1.419 3.596c.174.232 2.45 3.74 5.936 5.246.83.358 1.477.572 1.982.733.833.265 1.591.228 2.19.138.668-.1 2.053-.84 2.343-1.652.29-.812.29-1.507.203-1.652-.086-.145-.318-.232-.665-.406z"></path>
                </svg>
            </span>
        </a>
    )
}
