export default function LoadState({ loading, error }) {
  return error ? (
    <div className="alert error" role="alert">
      {error}
      <button
        className="text-link ml-3"
        onClick={() => window.location.reload()}
      >
        Retry
      </button>
    </div>
  ) : loading ? (
    <div
      className="journal-skeleton"
      role="status"
      aria-label="Loading your journal"
    >
      <span className="sr-only">Loading your journal…</span>
      <div className="skeleton-cards" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <div className="skeleton-card" key={index}>
            <i />
            <b />
            <span />
          </div>
        ))}
      </div>
      <div className="skeleton-plot" aria-hidden="true" />
    </div>
  ) : null;
}
