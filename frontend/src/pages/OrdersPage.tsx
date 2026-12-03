import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorMessage, Loader, formatPrice } from '../components/Feedback';
import { orderService } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import type { Order } from '../types';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    orderService.getMine().then(setOrders).catch((e) => setError(getErrorMessage(e)));
  }, []);

  if (error) return <ErrorMessage message={error} />;
  if (!orders) return <Loader label="Chargement des commandes…" />;

  return (
    <section className="page">
      <h1>Mes commandes</h1>
      {orders.length === 0 ? (
        <p className="muted">Aucune commande pour le moment. <Link to="/">Découvrir les produits</Link></p>
      ) : (
        <div className="box table-wrap">
          <table className="cart-table">
            <thead>
              <tr><th>N°</th><th>Date</th><th>Articles</th><th>Total</th><th>Statut</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="mono">{o._id.slice(-8)}</td>
                  <td>{new Date(o.createdAt).toLocaleDateString('fr-FR')}</td>
                  <td>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                  <td><strong>{formatPrice(o.totalAmount)}</strong></td>
                  <td><span className={`status ${o.status}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
