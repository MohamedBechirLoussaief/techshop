import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { itemCount } = useCart();
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2B59C3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M8 20h8M12 16v4" />
        </svg>
        TechShop
      </Link>
      <nav>
        <NavLink to="/" end>Produits</NavLink>
        {user ? (
          <>
            <NavLink to="/orders">Mes commandes</NavLink>
            <span className="user">{user.name}</span>
            <button className="link" onClick={logout}>Déconnexion</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Connexion</NavLink>
            <NavLink to="/register">Inscription</NavLink>
          </>
        )}
        <NavLink to="/cart" className="cart-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="9" cy="20" r="1.5" />
            <circle cx="18" cy="20" r="1.5" />
            <path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 7H6" />
          </svg>
          Panier <span className="badge" aria-label="articles dans le panier">{itemCount}</span>
        </NavLink>
      </nav>
    </header>
  );
}
