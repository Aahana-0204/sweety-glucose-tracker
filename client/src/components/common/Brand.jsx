import { Activity } from 'lucide-react';
export default function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark">
        <Activity size={23} strokeWidth={2.5} />
      </span>
      <span>
        Sweety<span className="brand-dot">.</span>
      </span>
    </div>
  );
}
