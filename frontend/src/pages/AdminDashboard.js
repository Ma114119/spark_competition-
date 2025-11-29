import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Users, ShoppingCart, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);

      // Fetch products count
      try {
        const productsRes = await api.get(API_ENDPOINTS.PRODUCTS.LIST, { params: { limit: 1, page: 1 } });
        if (productsRes.data && productsRes.data.pagination) {
          setStats(prev => ({ ...prev, totalProducts: productsRes.data.pagination.total || 0 }));
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      }

      // Fetch users count
      try {
        const usersRes = await api.get(API_ENDPOINTS.USERS.LIST, { params: { limit: 1, page: 1 } });
        if (usersRes.data && usersRes.data.pagination) {
          setStats(prev => ({ ...prev, totalUsers: usersRes.data.pagination.total || 0 }));
        }
      } catch (error) {
        console.error('Error fetching users:', error);
      }

      // Fetch orders count
      try {
        const ordersRes = await api.get(API_ENDPOINTS.ORDERS.LIST, { params: { limit: 100, page: 1 } });
        if (ordersRes.data && ordersRes.data.success !== false) {
          const orders = ordersRes.data.data || [];
          setStats(prev => ({ ...prev, totalOrders: orders.length }));
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div className="welcome-section">
            <h1>Admin Dashboard</h1>
            <p>Welcome back, {user?.name || 'Administrator'}! Manage your online store.</p>
          </div>
          <div className="admin-badge">
            <span>ADMIN</span>
          </div>
        </div>

        <div className="admin-actions">
          <Link to="/admin/products" className="admin-action-card">
            <div className="action-icon products-icon">
              <Package size={24} />
            </div>
            <div className="action-content">
              <h3>View Products</h3>
              <p className="action-description">Manage product catalog</p>
              <div className="action-footer">
                <span className="action-count">{stats.totalProducts} products</span>
                <ArrowRight size={18} className="action-arrow" />
              </div>
            </div>
          </Link>

          <Link to="/admin/users" className="admin-action-card">
            <div className="action-icon users-icon">
              <Users size={24} />
            </div>
            <div className="action-content">
              <h3>View Users</h3>
              <p className="action-description">Manage customer accounts</p>
              <div className="action-footer">
                <span className="action-count">{stats.totalUsers} users</span>
                <ArrowRight size={18} className="action-arrow" />
              </div>
            </div>
          </Link>

          <Link to="/admin/orders" className="admin-action-card">
            <div className="action-icon orders-icon">
              <ShoppingCart size={24} />
            </div>
            <div className="action-content">
              <h3>View Orders</h3>
              <p className="action-description">Manage customer orders</p>
              <div className="action-footer">
                <span className="action-count">{stats.totalOrders} orders</span>
                <ArrowRight size={18} className="action-arrow" />
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
