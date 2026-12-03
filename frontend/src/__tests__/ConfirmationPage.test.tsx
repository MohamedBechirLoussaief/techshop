import { screen } from '@testing-library/react';
import ConfirmationPage from '../pages/ConfirmationPage';
import { orderService } from '../services/orderService';
import { mockAuth, mockCart, renderWithProviders } from '../test-utils';
import type { Order } from '../types';

jest.mock('../services/orderService');
const mockedService = orderService as jest.Mocked<typeof orderService>;

const order: Order = {
  _id: 'order123',
  items: [{ product: 'p1', name: 'Clavier mécanique', price: 89.9, quantity: 2 }],
  totalAmount: 179.8,
  stripePaymentIntentId: 'pi_1',
  status: 'paid',
  createdAt: '2026-12-01T10:00:00.000Z',
};

describe('ConfirmationPage', () => {
  afterEach(() => jest.clearAllMocks());

  it('affiche la commande payée et vide le panier', async () => {
    mockedService.getById.mockResolvedValue(order);
    const cart = mockCart();
    renderWithProviders(<ConfirmationPage />, cart, '/confirmation?orderId=order123&redirect_status=succeeded');

    expect(await screen.findByText(/merci pour votre commande/i)).toBeInTheDocument();
    expect(screen.getByTestId('order-status')).toHaveTextContent('paid');
    expect(screen.getByText('Total payé').parentElement).toHaveTextContent('179,80');
    expect(mockedService.getById).toHaveBeenCalledWith('order123');
    expect(cart.clear).toHaveBeenCalled();
  });

  it('affiche un message d attente quand la commande est encore pending', async () => {
    mockedService.getById.mockResolvedValue({ ...order, status: 'pending' });
    renderWithProviders(<ConfirmationPage />, mockCart(), '/confirmation?orderId=order123');

    expect(await screen.findByText(/paiement en cours de validation/i)).toBeInTheDocument();
  });

  it('affiche un refus si le paiement a échoué', async () => {
    mockedService.getById.mockResolvedValue({ ...order, status: 'failed' });
    const cart = mockCart();
    renderWithProviders(<ConfirmationPage />, cart, '/confirmation?orderId=order123');

    expect(await screen.findByText(/paiement refusé/i)).toBeInTheDocument();
    expect(cart.clear).not.toHaveBeenCalled();
  });

  it('affiche le lien vers les commandes si l utilisateur est connecté', async () => {
    mockedService.getById.mockResolvedValue(order);
    const auth = mockAuth({ user: { _id: 'u1', name: 'Ali', email: 'ali@test.com' }, isAuthenticated: true });
    renderWithProviders(<ConfirmationPage />, mockCart(), '/confirmation?orderId=order123', auth);

    expect(await screen.findByRole('link', { name: /suivre mes commandes/i })).toBeInTheDocument();
  });

  it('affiche une erreur si la commande est introuvable', async () => {
    mockedService.getById.mockRejectedValue(new Error('Commande introuvable'));
    renderWithProviders(<ConfirmationPage />, mockCart(), '/confirmation?orderId=bad');

    expect(await screen.findByRole('alert')).toHaveTextContent('Commande introuvable');
  });

  it('affiche une erreur sans identifiant de commande', () => {
    renderWithProviders(<ConfirmationPage />, mockCart(), '/confirmation');
    expect(screen.getByRole('alert')).toHaveTextContent(/aucune commande/i);
  });
});
