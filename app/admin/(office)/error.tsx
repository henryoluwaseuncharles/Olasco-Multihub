"use client";

export default function AdminOfficeError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="admin-page">
      <section className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>Could not load this page</h2>
            <p>A temporary server/data error occurred. Please try again.</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12, padding: "0 20px 20px" }}>
          <button className="btn btn-primary btn-sm" onClick={() => reset()}>
            Try again
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      </section>
    </div>
  );
}
