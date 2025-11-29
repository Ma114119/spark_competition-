import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Package, Star, User, TrendingUp, Heart, CreditCard, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import './CustomerDashboard.css';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    cartItems: 0,
    orders: 0,
    reviews: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch cart count
      try {
        const cartResponse = await api.get(API_ENDPOINTS.CART.GET());
        if (cartResponse.data && cartResponse.data.success !== false) {
          setStats(prev => ({ ...prev, cartItems: cartResponse.data.data?.length || 0 }));
        }
      } catch (error) {
        // Cart might be empty, that's okay
      }

      // TODO: Fetch orders count when orders API is ready
      // TODO: Fetch reviews count when reviews API is ready

      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="customer-dashboard">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div className="welcome-section">
            <h1>Welcome back, {user?.name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Customer'}! 👋</h1>
            <p>Here's what's happening with your account</p>
          </div>
          <div className="user-avatar">
            <User size={32} />
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon cart">
              <ShoppingCart size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.cartItems}</div>
              <div className="stat-label">Items in Cart</div>
            </div>
            <Link to="/cart" className="stat-link">View Cart →</Link>
          </div>

          <div className="stat-card">
            <div className="stat-icon orders">
              <Package size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.orders}</div>
              <div className="stat-label">Total Orders</div>
            </div>
            <Link to="/orders" className="stat-link">View Orders →</Link>
          </div>

          <div className="stat-card">
            <div className="stat-icon reviews">
              <Star size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.reviews}</div>
              <div className="stat-label">My Reviews</div>
            </div>
            <Link to="/reviews" className="stat-link">View Reviews →</Link>
          </div>
        </div>

        <div className="dashboard-grid">
          <Link to="/cart" className="dashboard-card cart-card">
            <div className="card-icon-wrapper">
              <ShoppingCart size={40} />
            </div>
            <div className="card-content">
              <h3>My Shopping Cart</h3>
              <p>View and manage items in your cart</p>
              <div className="card-badge">{stats.cartItems} items</div>
            </div>
            <div className="card-arrow">→</div>
          </Link>

          <Link to="/orders" className="dashboard-card orders-card">
            <div className="card-icon-wrapper">
              <Package size={40} />
            </div>
            <div className="card-content">
              <h3>My Orders</h3>
              <p>Track your order history and status</p>
              <div className="card-badge">{stats.orders} orders</div>
            </div>
            <div className="card-arrow">→</div>
          </Link>

          <Link to="/reviews" className="dashboard-card reviews-card">
            <div className="card-icon-wrapper">
              <Star size={40} />
            </div>
            <div className="card-content">
              <h3>My Reviews</h3>
              <p>View and manage your product reviews</p>
              <div className="card-badge">{stats.reviews} reviews</div>
            </div>
            <div className="card-arrow">→</div>
          </Link>

          <Link to="/profile" className="dashboard-card profile-card">
            <div className="card-icon-wrapper">
              <User size={40} />
            </div>
            <div className="card-content">
              <h3>My Profile</h3>
              <p>Update your account information</p>
              <div className="card-badge">Edit</div>
            </div>
            <div className="card-arrow">→</div>
          </Link>

          <Link to="/products" className="dashboard-card shop-card">
            <div className="card-icon-wrapper">
              <TrendingUp size={40} />
            </div>
            <div className="card-content">
              <h3>Continue Shopping</h3>
              <p>Browse more products and deals</p>
              <div className="card-badge">Shop Now</div>
            </div>
            <div className="card-arrow">→</div>
          </Link>

          <div className="dashboard-card settings-card">
            <div className="card-icon-wrapper">
              <Settings size={40} />
            </div>
            <div className="card-content">
              <h3>Settings</h3>
              <p>Manage your preferences</p>
              <div className="card-badge">Coming Soon</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
