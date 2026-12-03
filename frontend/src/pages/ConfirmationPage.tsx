import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ErrorMessage, Loader, formatPrice } from '../components/Feedback';
import { orderService } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import type { Order } from '../types';

const MAX_ATTEMPTS = 10;
const POLL_INTERVAL_MS = 1500;

export default function ConfirmationPage() {
  const [params] = useSearchParams();
  const orderId = params.get('orderId');
  const redirectStatus = params.get('redirect_status');
  const { clear } = useCart();
  const { user } = useAuth();

  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cleared = useRef(false);

  useEffect(() => {
    if (!orderId) return;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;

    const poll = async () => {
      try {
        const o = await orderService.getById(orderId);
        setOrder(o);
        attempts += 1;
        if (o.status === 'pending' && attempts < MAX_ATTEMPTS) {
          timer = setTimeout(poll, POLL_INTERVAL_MS);
        }
      } catch (e) {
        setError(getErrorMessage(e));
      }
    };
    poll();
    return () => clearTimeout(timer);
  }, [orderId]);

  useEffect(() => {
    if (!cleared.current && (redirectStatus === 'succeeded' || order?.status === 'paid')) {
      cleared.current = true;
      clear();
    }
  }, [redirectStatus, order?.status, clear]);

  if (!orderId) return <ErrorMessage message="Aucune commande à afficher." />;
  if (error) return <ErrorMessage message={error} />;
  if (!order) return <Loader label="Vérification du paiement…" />;

  const failed = redirectStatus === 'requires_payment_method' || order.status === 'failed';
  const paid = order.status === 'paid';

  if (failed) {
    return (
      <section className="box confirmation">
        <div className="icon-circle ko">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </div>
        <h1>Paiement refusé</h1>
        <p>Votre paiement n'a pas abouti. Aucun montant n'a été débité.</p>
        <div className="actions">
          <Link to="/cart" className="button">Retour au panier</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="box confirmation">
      <div className={paid ? 'icon-circle ok' : 'icon-circle wait'}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>
      <div>
        <h1>{paid ? 'Merci pour votre commande !' : 'Paiement en cours de validation…'}</h1>
        <p>{paid ? 'Votre paiement a été confirmé par Stripe.' : 'Nous attendons la confirmation de Stripe.'}</p>
      </div>

      <div className="order-info">
        <div>
          <span>N° de commande</span>
          <strong className="mono">{order._id}</strong>
        </div>
        <div>
          <span>Statut</span>
          <span className={`status ${order.status}`} data-testid="order-status">{order.status}</span>
        </div>
        <div>
          <span>Date</span>
          <strong>{new Date(order.createdAt).toLocaleDateString('fr-FR')}</strong>
        </div>
      </div>

      <div>
        {order.items.map((i, idx) => (
          <div className="line" key={idx}>
            <span>{i.quantity} × {i.name}</span>
            <span>{formatPrice(i.price * i.quantity)}</span>
          </div>
        ))}
        <div className="line total">
          <strong>Total payé</strong>
          <strong>{formatPrice(order.totalAmount)}</strong>
        </div>
      </div>

      <div className="actions">
        <Link to="/" className="button">Continuer mes achats</Link>
        {user && <Link to="/orders" className="button secondary">Suivre mes commandes</Link>}
      </div>
    </section>
  );
}
