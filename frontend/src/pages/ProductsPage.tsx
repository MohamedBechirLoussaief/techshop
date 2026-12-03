import { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { ErrorMessage, Loader } from '../components/Feedback';
import { productService } from '../services/productService';
import { getErrorMessage } from '../services/api';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';

export default function ProductsPage() {
  const { addItem } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setProducts(await productService.getAll());
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (productId: string) => {
    await addItem(productId, 1);
    const name = products.find((p) => p._id === productId)?.name;
    setNotice(`${name ?? 'Produit'} ajouté au panier`);
    setTimeout(() => setNotice(null), 2500);
  };

  if (loading) return <Loader label="Chargement des produits…" />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;

  return (
    <section className="page">
      <div>
        <p className="eyebrow">Catalogue</p>
        <h1>Nos produits informatiques</h1>
      </div>

      {notice && <div role="status" className="alert success">{notice}</div>}

      {products.length === 0 ? (
        <p className="muted">Aucun produit disponible.</p>
      ) : (
        <div className="grid">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} onAdd={handleAdd} />
          ))}
        </div>
      )}
    </section>
  );
}
