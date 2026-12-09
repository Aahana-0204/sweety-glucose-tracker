import { Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
export default function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Sweety home">
      <span className="brand-mark">
        <Activity size={23} strokeWidth={2.5} />
      </span>
      <span>
        Sweety<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
