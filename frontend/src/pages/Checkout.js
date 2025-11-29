import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, MapPin, ShoppingBag, Lock } from 'lucide-react';
import api from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import toast from 'react-hot-toast';
import './Checkout.css';

const Checkout = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    shipping_address: '',
    payment_method: 'card',
    notes: '',
    card_number: '',
    card_name: '',
    card_expiry: '',
    card_cvv: ''
  });
  const [totals, setTotals] = useState({
    subtotal: 0,
    tax: 0,
    shipping: 0,
    total: 0
  });

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await api.get(API_ENDPOINTS.CART.GET());
      if (response.data && response.data.success !== false) {
        setCartItems(response.data.data || []);
        const subtotal = parseFloat(response.data.total || 0);
        const tax = subtotal * 0.1; // 10% tax
        const shipping = 0; // Free shipping
        const total = subtotal + tax + shipping;
        setTotals({ subtotal, tax, shipping, total });
      } else {
        toast.error('Your cart is empty');
        navigate('/cart');
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
      toast.error('Failed to load cart');
      navigate('/cart');
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.shipping_address.trim()) {
      toast.error('Please enter shipping address');
      return;
    }

    if (formData.payment_method === 'card') {
      if (!formData.card_number || !formData.card_name || !formData.card_expiry || !formData.card_cvv) {
        toast.error('Please fill in all card details');
        return;
      }
      // Show dummy payment success message
      toast.success('Card payment processed successfully (Demo Mode)');
    }

    try {
      setSubmitting(true);
      const orderData = {
        shipping_address: formData.shipping_address,
        payment_method: formData.payment_method,
        notes: formData.notes
      };
      const response = await api.post(API_ENDPOINTS.ORDERS.CREATE, orderData);

      if (response.data && response.data.success) {
        toast.success('Order placed successfully!');
        navigate('/customer');
      } else {
        toast.error(response.data?.error || 'Failed to place order');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error(error.response?.data?.error || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading checkout...</div>;
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <h1>Checkout</h1>

        <div className="checkout-content">
          <div className="checkout-form-section">
            <form onSubmit={handleSubmit}>
              <div className="form-section">
                <div className="section-header">
                  <MapPin size={24} />
                  <h2>Shipping Address</h2>
                </div>
                <div className="form-group">
                  <label>Full Address *</label>
                  <textarea
                    required
                    value={formData.shipping_address}
                    onChange={(e) => setFormData({ ...formData, shipping_address: e.target.value })}
                    placeholder="Enter your complete shipping address..."
                    rows="4"
                    className="input"
                  />
                </div>
              </div>

              <div className="form-section">
                <div className="section-header">
                  <CreditCard size={24} />
                  <h2>Payment Method</h2>
                </div>
                <div className="payment-methods">
                  <label className="payment-option">
                    <input
                      type="radio"
                      name="payment_method"
                      value="card"
                      checked={formData.payment_method === 'card'}
                      onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                    />
                    <div className="payment-option-content">
                      <CreditCard size={20} />
                      <span>Credit/Debit Card</span>
                    </div>
                  </label>
                  <label className="payment-option">
                    <input
                      type="radio"
                      name="payment_method"
                      value="cash"
                      checked={formData.payment_method === 'cash'}
                      onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                    />
                    <div className="payment-option-content">
                      <ShoppingBag size={20} />
                      <span>Cash on Delivery</span>
                    </div>
                  </label>
                </div>

                {formData.payment_method === 'card' && (
                  <div className="card-details-form">
                    <div className="form-group">
                      <label>Card Number *</label>
                      <div className="card-input-wrapper">
                        <CreditCard size={20} />
                        <input
                          type="text"
                          required={formData.payment_method === 'card'}
                          value={formData.card_number}
                          onChange={(e) => setFormData({ ...formData, card_number: formatCardNumber(e.target.value) })}
                          placeholder="1234 5678 9012 3456"
                          maxLength="19"
                          className="input"
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Cardholder Name *</label>
                      <input
                        type="text"
                        required={formData.payment_method === 'card'}
                        value={formData.card_name}
                        onChange={(e) => setFormData({ ...formData, card_name: e.target.value.toUpperCase() })}
                        placeholder="JOHN DOE"
                        className="input"
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Expiry Date *</label>
                        <input
                          type="text"
                          required={formData.payment_method === 'card'}
                          value={formData.card_expiry}
                          onChange={(e) => setFormData({ ...formData, card_expiry: formatExpiry(e.target.value) })}
                          placeholder="MM/YY"
                          maxLength="5"
                          className="input"
                        />
                      </div>
                      <div className="form-group">
                        <label>CVV *</label>
                        <div className="cvv-input-wrapper">
                          <Lock size={16} />
                          <input
                            type="text"
                            required={formData.payment_method === 'card'}
                            value={formData.card_cvv}
                            onChange={(e) => setFormData({ ...formData, card_cvv: e.target.value.replace(/\D/g, '').substring(0, 3) })}
                            placeholder="123"
                            maxLength="3"
                            className="input"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="payment-security-note">
                      <Lock size={16} />
                      <span>Your payment information is secure and encrypted</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="form-section">
                <div className="form-group">
                  <label>Order Notes (Optional)</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Any special instructions..."
                    rows="3"
                    className="input"
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-large checkout-btn" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner"></span>
                    Processing...
                  </>
                ) : (
                  <>
                    <Lock size={20} />
                    Place Order - ${totals.total.toFixed(2)}
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="order-summary">
            <h2>Order Summary</h2>
            <div className="order-items">
              {cartItems.map((item) => (
                <div key={item.id} className="order-item">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="item-image" />
                  )}
                  <div className="item-info">
                    <h4>{item.name}</h4>
                    <p>Qty: {item.quantity} × ${parseFloat(item.price).toFixed(2)}</p>
                  </div>
                  <div className="item-total">
                    ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="order-totals">
              <div className="total-row">
                <span>Subtotal</span>
                <span>${totals.subtotal.toFixed(2)}</span>
              </div>
              <div className="total-row">
                <span>Tax (10%)</span>
                <span>${totals.tax.toFixed(2)}</span>
              </div>
              <div className="total-row">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="total-row total">
                <span>Total</span>
                <span>${totals.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
