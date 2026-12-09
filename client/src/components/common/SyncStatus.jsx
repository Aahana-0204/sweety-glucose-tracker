export default function SyncStatus({ updatedAt, loading, error }) {
  return (
    <p className="sync-status" aria-live="polite">
      {error
        ? 'Could not refresh. Any readings shown are from the last successful update.'
        : loading
          ? 'Fetching your saved readings…'
          : updatedAt
            ? `Updated ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Kolkata' })} IST · refreshes every minute and when you return`
            : ''}
    </p>
  );
}
