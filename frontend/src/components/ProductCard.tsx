import { useState } from 'react';
import type { Product } from '../types';
import { formatPrice } from './Feedback';

interface Props {
  product: Product;
  onAdd: (productId: string) => Promise<void>;
}

export default function ProductCard({ product, onAdd }: Props) {
  const [adding, setAdding] = useState(false);
  const outOfStock = product.stock <= 0;

  const handleAdd = async () => {
    setAdding(true);
    try {
      await onAdd(product._id);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="card" data-testid="product-card">
      {product.image ? (
        <img src={product.image} alt={product.name} loading="lazy" />
      ) : (
        <div className="placeholder">
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="m21 15-5-5L5 21" />
          </svg>
        </div>
      )}
      <div className="card-body">
        <span className="tag">{product.category}</span>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="row">
          <strong>{formatPrice(product.price)}</strong>
          <span className={outOfStock ? 'stock out' : 'stock'}>
            {outOfStock ? 'Rupture de stock' : `${product.stock} en stock`}
          </span>
        </div>
        <button onClick={handleAdd} disabled={outOfStock || adding}>
          {adding ? 'Ajout…' : 'Ajouter au panier'}
        </button>
      </div>
    </article>
  );
}
