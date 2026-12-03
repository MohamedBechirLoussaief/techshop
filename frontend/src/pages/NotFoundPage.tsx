import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="not-found">
      <p className="big">404</p>
      <h1>Page introuvable</h1>
      <p className="muted">La page demandée n'existe pas ou a été déplacée.</p>
      <Link to="/" className="button">Retour au catalogue</Link>
    </section>
  );
}
