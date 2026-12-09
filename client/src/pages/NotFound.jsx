import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <main className="not-found">
      <span className="eyebrow">404 · PAGE NOT FOUND</span>
      <h1>A little off track.</h1>
      <p className="muted">Let’s get you back to your journal.</p>
      <Link className="btn primary mt-6" to="/">
        Back to dashboard
      </Link>
    </main>
  );
}
