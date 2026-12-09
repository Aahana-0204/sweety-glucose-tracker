import { useEffect } from 'react';
import { CircleCheck, AlertCircle, X } from 'lucide-react';

export default function Toast({ message, kind = 'success', onDismiss }) {
  useEffect(() => {
    if (kind === 'error') return;
    const timeout = window.setTimeout(onDismiss, 6000);
    return () => window.clearTimeout(timeout);
  }, [message, kind, onDismiss]);
  const Icon = kind === 'error' ? AlertCircle : CircleCheck;
  return (
    <div
      className={`toast toast-${kind}`}
      role={kind === 'error' ? 'alert' : 'status'}
    >
      <span className="toast-symbol">
        <Icon size={21} />
      </span>
      <div>
        <strong>
          {kind === 'error' ? 'Something needs your attention' : 'All set'}
        </strong>
        <p>{message}</p>
      </div>
      <button
        className="icon-button"
        aria-label="Dismiss notification"
        onClick={onDismiss}
      >
        <X size={17} />
      </button>
    </div>
  );
}
