import { useState } from 'react';
import type { FormEvent } from 'react';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { TND_PER_EUR, formatEuro, formatPrice } from './Feedback';

interface Props {
  orderId: string;
  amount: number;
}

export default function CheckoutForm({ orderId, amount }: Props) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setSubmitting(true);
    setError(null);

    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/confirmation?orderId=${orderId}`,
      },
    });

    if (stripeError) setError(stripeError.message ?? 'Le paiement a échoué');
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="box checkout-form">
      <div className="row">
        <h2>Informations de paiement</h2>
        <span className="test-badge">MODE TEST</span>
      </div>
      <PaymentElement />
      {error && <div role="alert" className="alert error">{error}</div>}
      <button type="submit" disabled={!stripe || submitting}>
        {submitting ? 'Paiement en cours…' : `Payer ${formatPrice(amount)}`}
      </button>
      <p className="muted small">
        Le paiement est traité en euros par Stripe : {formatEuro(amount)} (1 € = {TND_PER_EUR} DT).
      </p>
      <p className="muted small">Carte de test : 4242 4242 4242 4242, date future, CVC quelconque.</p>
    </form>
  );
}
