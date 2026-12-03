import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProductsPage from '../pages/ProductsPage';
import { productService } from '../services/productService';
import { mockCart, renderWithProviders, sampleProducts } from '../test-utils';

jest.mock('../services/productService');
const mockedService = productService as jest.Mocked<typeof productService>;

describe('ProductsPage', () => {
  afterEach(() => jest.clearAllMocks());

  it('affiche la liste des produits', async () => {
    mockedService.getAll.mockResolvedValue(sampleProducts);
    renderWithProviders(<ProductsPage />);

    expect(screen.getByRole('status')).toHaveTextContent(/chargement/i);
    expect(await screen.findAllByTestId('product-card')).toHaveLength(2);
    expect(screen.getByText('Clavier mécanique')).toBeInTheDocument();
  });

  it('désactive le bouton pour un produit en rupture de stock', async () => {
    mockedService.getAll.mockResolvedValue(sampleProducts);
    renderWithProviders(<ProductsPage />);

    const buttons = await screen.findAllByRole('button', { name: /ajouter au panier/i });
    expect(buttons[0]).toBeEnabled();
    expect(buttons[1]).toBeDisabled();
  });

  it('ajoute un produit au panier', async () => {
    mockedService.getAll.mockResolvedValue(sampleProducts);
    const cart = mockCart();
    renderWithProviders(<ProductsPage />, cart);

    const [first] = await screen.findAllByRole('button', { name: /ajouter au panier/i });
    await userEvent.click(first);

    expect(cart.addItem).toHaveBeenCalledWith('p1', 1);
    expect(await screen.findByText(/ajouté au panier/i)).toBeInTheDocument();
  });

  it("affiche une erreur si l'API échoue", async () => {
    mockedService.getAll.mockRejectedValue(new Error('Serveur indisponible'));
    renderWithProviders(<ProductsPage />);

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Serveur indisponible'));
  });
});
