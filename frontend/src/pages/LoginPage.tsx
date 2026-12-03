import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getErrorMessage } from '../services/api';
import { ErrorMessage } from '../components/Feedback';

export default function LoginPage() {
  const { login } = useAuth();
  const { refresh } = useCart();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(email, password);
      await refresh();
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth">
      <div className="intro">
        <h1>Connexion</h1>
        <p>Connectez-vous pour retrouver votre panier et vos commandes.</p>
      </div>
      <form onSubmit={handleSubmit}>
        <label>
          E-mail
          <input type="email" placeholder="vous@exemple.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Mot de passe
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <ErrorMessage message={error} />}
        <button type="submit" disabled={submitting}>{submitting ? 'Connexion…' : 'Se connecter'}</button>
      </form>
      <p>Pas encore de compte ? <Link to="/register">Créer un compte</Link></p>
    </section>
  );
}
