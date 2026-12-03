import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import CheckoutForm from '../components/CheckoutForm';
import { ErrorMessage, Loader, formatPrice } from '../components/Feedback';
import { paymentService } from '../services/paymentService';
import { getErrorMessage } from '../services/api';
import { useCart } from '../context/CartContext';
import { STRIPE_PUBLISHABLE_KEY } from '../env';

const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

export default function CheckoutPage() {
  const { cart, total } = useCart();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  const cartId = cart?._id;
  const isEmpty = !cart || cart.items.length === 0;

  useEffect(() => {
    if (!cartId || isEmpty || started.current) return;
    started.current = true;
    paymentService
      .createPaymentIntent(cartId)
      .then((res) => {
        setClientSecret(res.clientSecret);
        setOrderId(res.orderId);
      })
      .catch((e) => setError(getErrorMessage(e)));
  }, [cartId, isEmpty]);

  if (cart && isEmpty && !orderId) return <Navigate to="/cart" replace />;

  return (
    <section className="page">
      <div>
        <Link to="/cart" className="back">← Retour au panier</Link>
        <h1>Paiement</h1>
      </div>

      <div className="columns">
        <div className="main">
          {error && <ErrorMessage message={error} />}
          {!error && (!clientSecret || !orderId) && <Loader label="Préparation du paiement…" />}
          {clientSecret && orderId && (
            <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
              <CheckoutForm orderId={orderId} amount={total} />
            </Elements>
          )}
        </div>

        <aside className="box summary">
          <h2>Récapitulatif</h2>
          {cart?.items.map((i) => (
            <div className="line" key={i.product._id}>
              <span>{i.quantity} × {i.product.name}</span>
              <span>{formatPrice(i.product.price * i.quantity)}</span>
            </div>
          ))}
          <div className="line total">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <p className="muted small">Commande créée en statut « en attente » à l'ouverture de cette page.</p>
        </aside>
      </div>
    </section>
  );
}
