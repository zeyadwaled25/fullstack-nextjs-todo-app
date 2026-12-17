'use client';

// Last-resort boundary for errors thrown by the root layout itself.
// It replaces the whole document, so it renders its own <html> and <body>.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", margin: 0 }}>
        <div style={{ textAlign: "center", padding: 20 }}>
          <h2 style={{ fontSize: 24, fontWeight: 700 }}>Something went wrong</h2>
          <p style={{ color: "#666" }}>An unexpected error occurred. Please try again.</p>
          {error.digest && <p style={{ fontFamily: "monospace", fontSize: 12, color: "#999" }}>Error ID: {error.digest}</p>}
          <button
            onClick={() => reset()}
            style={{ marginTop: 16, padding: "8px 20px", borderRadius: 6, border: "none", background: "#111", color: "#fff", cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
