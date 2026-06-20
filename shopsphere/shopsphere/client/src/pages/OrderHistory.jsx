import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Spinner from '../components/Spinner';

const STATUS_LABELS = {
  pending: 'Pending',
  paid: 'Paid',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/orders/my')
      .then(({ data }) => setOrders(data.orders))
      .catch((err) => setError(err.response?.data?.message || 'Could not load orders.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading your orders…" />;

  return (
    <div className="page">
      <h1>Your orders</h1>
      {error && <p className="form-error">{error}</p>}

      {orders.length === 0 ? (
        <div className="empty-state">
          <p>You haven't placed any orders yet.</p>
          <Link to="/" className="btn btn-primary">
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="order-list">
          {orders.map((order) => (
            <li key={order._id} className="order-row">
              <Link to={`/orders/${order._id}`} className="order-row-link">
                <div>
                  <p className="order-id">Order #{order._id.slice(-8).toUpperCase()}</p>
                  <p className="muted small">
                    {new Date(order.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}{' '}
                    · {order.items.length} item{order.items.length > 1 ? 's' : ''}
                  </p>
                </div>
                <span className={`status-pill status-${order.status}`}>
                  {STATUS_LABELS[order.status]}
                </span>
                <p className="order-total">${order.totalAmount.toFixed(2)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
