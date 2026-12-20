import './globals.css';

export const metadata = { title: 'Trip Splitter', description: 'Split trip expenses with the fewest payments' };

// Five prayer-flag colours, repeated across the top of every page.
function Bunting() {
  const flags = ['#2f6fde', '#f4f6fb', '#d6402e', '#2e8f5b', '#f2b632'];
  return (
    <svg className="bunting" viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="flags" width="40" height="30" patternUnits="userSpaceOnUse">
          {flags.map((c, i) => (
            <polygon key={c} points={`${i * 8 + 0.5},2 ${i * 8 + 7.5},2 ${i * 8 + 4},24`} fill={c} />
          ))}
        </pattern>
      </defs>
      <line x1="0" y1="2" x2="200" y2="2" stroke="#8fa0c8" strokeWidth="0.6" />
      <rect width="200" height="30" fill="url(#flags)" />
    </svg>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="hero">
          <Bunting />
          <div className="hero-inner">
            <a href="/" className="brand">Trip Splitter</a>
            <p>One person pays. Everyone settles in the fewest transfers.</p>
          </div>
          <svg className="ridge" viewBox="0 0 800 90" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 90 L0 55 L90 20 L170 52 L270 8 L370 58 L470 24 L580 60 L690 16 L800 50 L800 90Z" fill="#2c3a63" />
            <path d="M0 90 L0 72 L120 46 L220 74 L340 40 L450 76 L560 50 L680 78 L800 56 L800 90Z" fill="#f3f6fb" />
          </svg>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
