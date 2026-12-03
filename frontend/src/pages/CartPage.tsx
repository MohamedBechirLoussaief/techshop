import { Link, useNavigate } from 'react-router-dom';
import CartItemRow from '../components/CartItemRow';
import { ErrorMessage, Loader, formatPrice } from '../components/Feedback';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { cart, total, itemCount, loading, error, updateQuantity, removeItem, refresh } = useCart();
  const navigate = useNavigate();
  const items = cart?.items ?? [];

  if (!cart && loading) return <Loader label="Chargement du panier…" />;

  return (
    <section className="page">
      <h1>Mon panier</h1>

      {error && <ErrorMessage message={error} onRetry={refresh} />}

      {items.length === 0 ? (
        <div className="empty">
          <p>Votre panier est vide.</p>
          <Link to="/" className="button">Voir les produits</Link>
        </div>
      ) : (
        <div className="columns">
          <div className="main box table-wrap">
            <table className="cart-table">
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Prix</th>
                  <th>Quantité</th>
                  <th>Sous-total</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <CartItemRow
                    key={item.product._id}
                    item={item}
                    disabled={loading}
                    onQuantityChange={updateQuantity}
                    onRemove={removeItem}
                  />
                ))}
              </tbody>
            </table>
          </div>

          <aside className="box summary">
            <h2>Récapitulatif</h2>
            <div className="line muted">
              <span>Articles ({itemCount})</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="line total">
              <span>Total</span>
              <span data-testid="cart-total">{formatPrice(total)}</span>
            </div>
            <button onClick={() => navigate('/checkout')} disabled={loading}>
              Passer au paiement
            </button>
            <Link to="/">Continuer mes achats</Link>
          </aside>
        </div>
      )}
    </section>
  );
}
