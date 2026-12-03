import type { CartItem } from '../types';
import { formatPrice } from './Feedback';

interface Props {
  item: CartItem;
  disabled?: boolean;
  onQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
}

export default function CartItemRow({ item, disabled, onQuantityChange, onRemove }: Props) {
  const { product, quantity } = item;

  return (
    <tr data-testid="cart-item">
      <td>
        <div className="cart-product">
          <img src={product.image} alt="" />
          <div>
            <strong>{product.name}</strong>
            <span>{product.category}</span>
          </div>
        </div>
      </td>
      <td>{formatPrice(product.price)}</td>
      <td>
        <div className="qty">
          <button
            aria-label={`Diminuer la quantité de ${product.name}`}
            disabled={disabled || quantity <= 1}
            onClick={() => onQuantityChange(product._id, quantity - 1)}
          >−</button>
          <span>{quantity}</span>
          <button
            aria-label={`Augmenter la quantité de ${product.name}`}
            disabled={disabled || quantity >= product.stock}
            onClick={() => onQuantityChange(product._id, quantity + 1)}
          >+</button>
        </div>
      </td>
      <td><strong>{formatPrice(product.price * quantity)}</strong></td>
      <td>
        <button className="danger" disabled={disabled} onClick={() => onRemove(product._id)}>
          Supprimer
        </button>
      </td>
    </tr>
  );
}
