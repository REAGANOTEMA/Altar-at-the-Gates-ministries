import { Link } from 'react-router-dom';
export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] bg-midnight text-ivory flex items-center relative overflow-hidden">
      <div className="absolute inset-0 pattern-lines opacity-20" />
      <div className="container-shell relative text-center py-20">
        <p className="font-accent text-gold tracking-[0.35em] text-sm mb-4">404</p>
        <h1 className="font-display text-5xl sm:text-6xl mb-5">Page Not Found</h1>
        <p className="text-ivory/70 max-w-xl mx-auto mb-8">The page you are looking for may have been moved, renamed, or is not available.</p>
        <div className="flex gap-4 justify-center flex-wrap"><Link to="/" className="btn-gold">Go Home</Link><Link to="/contact" className="btn-outline-light">Contact Us</Link></div>
      </div>
    </div>
  );
}
