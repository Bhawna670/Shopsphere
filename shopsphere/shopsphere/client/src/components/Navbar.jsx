import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Shop<span className="brand-accent">Sphere</span>
        </Link>

        <nav className="nav-links">
          <Link to="/">Shop</Link>
          {isAuthenticated && <Link to="/orders">My orders</Link>}
          {isAdmin && <Link to="/admin">Admin</Link>}
        </nav>

        <div className="navbar-actions">
          <Link to="/cart" className="cart-link">
            Cart
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </Link>

          {isAuthenticated ? (
            <div className="user-menu">
              <span className="user-greeting">Hi, {user.name.split(' ')[0]}</span>
              <button className="btn-link" onClick={handleLogout}>
                Log out
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-small">
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
