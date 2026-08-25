// app/global-error.tsx
// Root global error boundary. Next.js only recognizes global-error in the ROOT
// app directory — it replaces the root layout entirely, so it renders its own
// <html>/<body>, uses INLINE styles (Tailwind / global CSS is not guaranteed
// here), and self-detects theme (no theme context at this level).
//
// localStorage / matchMedia throw in the iOS WebView and private mode; a throw
// here would blank the page, so every access is guarded. Default to light.
'use client';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  let dark = false;
  try {
    const stored = window.localStorage.getItem('theme');
    dark = stored
      ? stored === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    /* WebView / private mode — default light */
  }

  const bg = dark ? '#0f172a' : '#ffffff';
  const fg = dark ? '#f8fafc' : '#0f172a';
  const sub = dark ? '#94a3b8' : '#64748b';

  return (
    <html lang="en" className={dark ? 'dark' : ''}>
      <body
        style={{
          margin: 0,
          background: bg,
          color: fg,
          fontFamily: 'system-ui, sans-serif',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: 24,
        }}
      >
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, margin: '0 0 8px' }}>
            Something went wrong
          </h1>
          <p style={{ color: sub, margin: '0 0 20px' }}>
            Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              background: '#2563eb',
              color: '#fff',
              border: 0,
              borderRadius: 8,
              padding: '10px 16px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
