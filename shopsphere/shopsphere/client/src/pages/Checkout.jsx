import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useCart } from '../context/CartContext';

const SHIPPING_FEE = 4.99;

const initialAddress = {
  fullName: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
};

export default function Checkout() {
  const { cart, subtotal, refreshCart } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState(initialAddress);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  function handleAddressChange(field, value) {
    setAddress((prev) => ({ ...prev, [field]: value }));
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError('');

    const requiredFields = Object.values(address);
    if (requiredFields.some((v) => !v.trim())) {
      setError('Please fill in your full shipping address.');
      return;
    }
    if (paymentMethod === 'card' && (!cardNumber || !cardExpiry || !cardCvc)) {
      setError('Please fill in your card details.');
      return;
    }

    setPlacing(true);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: address,
        paymentMethod,
      });
      await refreshCart();
      navigate(`/orders/${data.order._id}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order.');
    } finally {
      setPlacing(false);
    }
  }

  if (cart.items.length === 0) {
    return (
      <div className="page">
        <p className="muted">Your cart is empty — add something before checking out.</p>
      </div>
    );
  }

  const total = subtotal + SHIPPING_FEE;

  return (
    <div className="page checkout-page">
      <h1>Checkout</h1>

      <form className="checkout-layout" onSubmit={handlePlaceOrder}>
        <div className="checkout-form">
          <section className="checkout-section">
            <h2>Shipping address</h2>
            <div className="form-grid">
              <input
                placeholder="Full name"
                value={address.fullName}
                onChange={(e) => handleAddressChange('fullName', e.target.value)}
              />
              <input
                placeholder="Street address"
                value={address.street}
                onChange={(e) => handleAddressChange('street', e.target.value)}
              />
              <input
                placeholder="City"
                value={address.city}
                onChange={(e) => handleAddressChange('city', e.target.value)}
              />
              <input
                placeholder="State / Province"
                value={address.state}
                onChange={(e) => handleAddressChange('state', e.target.value)}
              />
              <input
                placeholder="Postal code"
                value={address.postalCode}
                onChange={(e) => handleAddressChange('postalCode', e.target.value)}
              />
              <input
                placeholder="Country"
                value={address.country}
                onChange={(e) => handleAddressChange('country', e.target.value)}
              />
            </div>
          </section>

          <section className="checkout-section">
            <h2>Payment method</h2>
            <div className="payment-options">
              <label className={paymentMethod === 'card' ? 'active' : ''}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'card'}
                  onChange={() => setPaymentMethod('card')}
                />
                Credit / Debit card
              </label>
              <label className={paymentMethod === 'cod' ? 'active' : ''}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />
                Cash on delivery
              </label>
            </div>

            {paymentMethod === 'card' && (
              <div className="form-grid">
                <input
                  placeholder="Card number"
                  inputMode="numeric"
                  maxLength={19}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                />
                <input
                  placeholder="MM/YY"
                  maxLength={5}
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                />
                <input
                  placeholder="CVC"
                  maxLength={4}
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                />
              </div>
            )}
            <p className="muted small">
              This is a demo checkout — no real payment is processed and no card data is sent
              anywhere.
            </p>
          </section>

          {error && <p className="form-error">{error}</p>}
        </div>

        <aside className="cart-summary">
          <h2>Order summary</h2>
          <ul className="summary-items">
            {cart.items.map((item) => (
              <li key={item.product._id} className="summary-row">
                <span>
                  {item.product.name} × {item.quantity}
                </span>
                <span>${(item.product.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>${SHIPPING_FEE.toFixed(2)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <button className="btn btn-primary btn-large" type="submit" disabled={placing}>
            {placing ? 'Placing order…' : 'Place order'}
          </button>
        </aside>
      </form>
    </div>
  );
}
