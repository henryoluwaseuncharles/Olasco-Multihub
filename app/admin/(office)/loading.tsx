export default function Loading() {
  return (
    <div className="admin-page" aria-busy="true" aria-live="polite">
      <div className="skeleton-block" style={{ height: 28, width: 220, marginBottom: 16 }} />
      <div className="skeleton-block" style={{ height: 120, marginBottom: 12 }} />
      <div className="skeleton-block" style={{ height: 120 }} />
    </div>
  );
}
