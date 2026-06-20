import { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import api from '../api/client';
import Spinner from '../components/Spinner';

const STATUS_LABELS = {
  pending: 'Pending',
  paid: 'Paid',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch((err) => setError(err.response?.data?.message || 'Order not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner label="Loading order…" />;
  if (error) return <p className="form-error page">{error}</p>;
  if (!order) return null;

  return (
    <div className="page order-detail-page">
      {location.state?.justPlaced && (
        <div className="success-banner">
          🎉 Your order was placed successfully! A confirmation has been recorded.
        </div>
      )}

      <Link to="/orders" className="back-link">
        ← Back to orders
      </Link>

      <div className="order-detail-header">
        <div>
          <h1>Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p className="muted">
            Placed{' '}
            {new Date(order.createdAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <span className={`status-pill status-${order.status}`}>{STATUS_LABELS[order.status]}</span>
      </div>

      <div className="order-detail-grid">
        <div>
          <h2>Items</h2>
          <ul className="summary-items">
            {order.items.map((item, idx) => (
              <li key={idx} className="summary-row">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>

          <h2>Shipping address</h2>
          <p>
            {order.shippingAddress.fullName}
            <br />
            {order.shippingAddress.street}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
            {order.shippingAddress.postalCode}
            <br />
            {order.shippingAddress.country}
          </p>
        </div>

        <aside className="cart-summary">
          <h2>Payment summary</h2>
          <div className="summary-row">
            <span>Items total</span>
            <span>${order.itemsTotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>${order.shippingFee.toFixed(2)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>${order.totalAmount.toFixed(2)}</span>
          </div>
          <p className="muted small">
            Paid via {order.paymentMethod === 'card' ? 'card' : 'cash on delivery'}
          </p>
        </aside>
      </div>
    </div>
  );
}
