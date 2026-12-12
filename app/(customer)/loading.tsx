export default function Loading() {
  return (
    <div className="page-pad" aria-busy="true" aria-live="polite">
      <div className="skeleton-block" style={{ height: 28, width: 180, marginBottom: 16 }} />
      <div className="skeleton-block" style={{ height: 96, marginBottom: 12 }} />
      <div className="skeleton-block" style={{ height: 96, marginBottom: 12 }} />
      <div className="skeleton-block" style={{ height: 96 }} />
    </div>
  );
}
