import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import toast from 'react-hot-toast';
import './Cart.css';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await api.get(API_ENDPOINTS.CART.GET());
      if (response.data && response.data.success !== false) {
        setCartItems(response.data.data || []);
        setTotal(parseFloat(response.data.total || 0));
      } else {
        setCartItems([]);
        setTotal(0);
        if (response.data?.error) {
          toast.error(response.data.error);
        }
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
      setCartItems([]);
      setTotal(0);
      // Don't show error if cart is just empty (401/404 is okay)
      if (error.response?.status !== 401 && error.response?.status !== 404) {
        toast.error(error.response?.data?.error || 'Failed to load cart');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    
    try {
      await api.put(API_ENDPOINTS.CART.UPDATE(itemId), {
        quantity: newQuantity
      });
      fetchCart();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update quantity');
    }
  };

  const removeItem = async (itemId) => {
    try {
      await api.delete(API_ENDPOINTS.CART.DELETE(itemId));
      toast.success('Item removed from cart');
      fetchCart();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to remove item');
    }
  };

  if (loading) {
    return <div className="loading">Loading cart...</div>;
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <h1>Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={64} />
            <h2>Your cart is empty</h2>
            <p>Start shopping to add items to your cart</p>
            <Link to="/products" className="btn btn-primary">
              Browse Products
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cartItems.map((item) => (
                <div key={item.id} className="cart-item">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="item-image" />
                  )}
                  <div className="item-details">
                    <Link to={`/products/${item.product_id}`}>
                      <h3>{item.name}</h3>
                    </Link>
                    <p className="item-price">${parseFloat(item.price).toFixed(2)}</p>
                  </div>
                  <div className="item-quantity">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                      <Minus size={18} />
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                      <Plus size={18} />
                    </button>
                  </div>
                  <div className="item-subtotal">
                    ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </div>
                  <button
                    className="remove-btn"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove item"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping:</span>
                <span>Free</span>
              </div>
              <div className="summary-row total">
                <span>Total:</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <Link to="/checkout" className="btn btn-primary checkout-btn">
                Proceed to Checkout
                <ArrowRight size={20} />
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Cart;

