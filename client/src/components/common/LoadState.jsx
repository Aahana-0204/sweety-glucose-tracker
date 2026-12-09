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
    <div className="loading-state" role="status">
      <span className="spinner" />
      Loading your journal…
    </div>
  ) : null;
}
