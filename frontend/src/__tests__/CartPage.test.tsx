import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CartPage from '../pages/CartPage';
import { mockCart, renderWithProviders, sampleProducts } from '../test-utils';

describe('CartPage', () => {
  it('affiche un message quand le panier est vide', () => {
    renderWithProviders(<CartPage />);
    expect(screen.getByText(/votre panier est vide/i)).toBeInTheDocument();
  });

  it('affiche les articles et le total', () => {
    const cart = mockCart({
      cart: { _id: 'c1', items: [{ product: sampleProducts[0], quantity: 2 }] },
      itemCount: 2,
      total: 179.8,
    });
    renderWithProviders(<CartPage />, cart);

    expect(screen.getAllByTestId('cart-item')).toHaveLength(1);
    expect(screen.getByTestId('cart-total')).toHaveTextContent('179,80');
  });

  it('modifie la quantité et supprime un article', async () => {
    const cart = mockCart({
      cart: { _id: 'c1', items: [{ product: sampleProducts[0], quantity: 2 }] },
    });
    renderWithProviders(<CartPage />, cart);

    await userEvent.click(screen.getByRole('button', { name: /augmenter/i }));
    expect(cart.updateQuantity).toHaveBeenCalledWith('p1', 3);

    await userEvent.click(screen.getByRole('button', { name: /diminuer/i }));
    expect(cart.updateQuantity).toHaveBeenCalledWith('p1', 1);

    await userEvent.click(screen.getByRole('button', { name: /supprimer/i }));
    expect(cart.removeItem).toHaveBeenCalledWith('p1');
  });
});
