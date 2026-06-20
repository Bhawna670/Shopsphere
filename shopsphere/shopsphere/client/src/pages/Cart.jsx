import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Spinner from '../components/Spinner';

export default function Cart() {
  const { cart, cartLoading, cartError, subtotal, updateItem, removeItem } = useCart();
  const navigate = useNavigate();

  if (cartLoading) return <Spinner label="Loading your cart…" />;

  return (
    <div className="page cart-page">
      <h1>Your cart</h1>

      {cartError && <p className="form-error">{cartError}</p>}

      {cart.items.length === 0 ? (
        <div className="empty-state">
          <p>Your cart is empty.</p>
          <Link to="/" className="btn btn-primary">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <ul className="cart-list">
            {cart.items.map((item) => (
              <li key={item.product._id} className="cart-row">
                <img src={item.product.image} alt={item.product.name} />
                <div className="cart-row-info">
                  <Link to={`/products/${item.product._id}`}>{item.product.name}</Link>
                  <p className="muted">${item.product.price.toFixed(2)} each</p>
                </div>
                <input
                  type="number"
                  min="1"
                  max={item.product.stock}
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(item.product._id, Math.max(1, Number(e.target.value)))
                  }
                />
                <p className="cart-row-total">
                  ${(item.product.price * item.quantity).toFixed(2)}
                </p>
                <button
                  className="btn-link btn-link-danger"
                  onClick={() => removeItem(item.product._id)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <aside className="cart-summary">
            <h2>Order summary</h2>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row muted">
              <span>Shipping</span>
              <span>calculated at checkout</span>
            </div>
            <button className="btn btn-primary btn-large" onClick={() => navigate('/checkout')}>
              Proceed to checkout
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
