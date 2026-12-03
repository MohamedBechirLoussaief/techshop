import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getErrorMessage } from '../services/api';
import { ErrorMessage } from '../components/Feedback';

export default function RegisterPage() {
  const { register } = useAuth();
  const { refresh } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (field: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.password.length < 6) return setError('Le mot de passe doit contenir au moins 6 caractères.');
    if (form.password !== form.confirm) return setError('Les mots de passe ne correspondent pas.');

    setSubmitting(true);
    setError(null);
    try {
      await register(form.name, form.email, form.password);
      await refresh();
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth">
      <div className="intro">
        <h1>Créer un compte</h1>
        <p>Votre panier sera lié à votre compte.</p>
      </div>
      <form onSubmit={handleSubmit}>
        <label>Nom<input required value={form.name} onChange={set('name')} /></label>
        <label>E-mail<input type="email" required value={form.email} onChange={set('email')} /></label>
        <label>Mot de passe<input type="password" required value={form.password} onChange={set('password')} /></label>
        <label>Confirmer le mot de passe<input type="password" required value={form.confirm} onChange={set('confirm')} /></label>
        {error && <ErrorMessage message={error} />}
        <button type="submit" disabled={submitting}>{submitting ? 'Création…' : "S'inscrire"}</button>
      </form>
      <p>Déjà inscrit ? <Link to="/login">Se connecter</Link></p>
    </section>
  );
}
