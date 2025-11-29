import React, { useState, useEffect } from 'react';
import { Package, Eye, CheckCircle, XCircle, Truck, Clock } from 'lucide-react';
import api from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import toast from 'react-hot-toast';
import './AdminOrders.css';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = {
        ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
        limit: 100,
        page: 1
      };
      const response = await api.get(API_ENDPOINTS.ORDERS.LIST, { params });
      if (response.data && response.data.success !== false) {
        setOrders(response.data.data || []);
      } else {
        setOrders([]);
        toast.error(response.data?.error || 'Failed to load orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      setOrders([]);
      toast.error(error.response?.data?.error || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.put(API_ENDPOINTS.ORDERS.UPDATE_STATUS(orderId), { status: newStatus });
      toast.success('Order status updated');
      fetchOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update order status');
    }
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <Clock size={18} />,
      processing: <Package size={18} />,
      shipped: <Truck size={18} />,
      delivered: <CheckCircle size={18} />,
      cancelled: <XCircle size={18} />,
      refunded: <XCircle size={18} />
    };
    return icons[status] || <Package size={18} />;
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'var(--warning)',
      processing: 'var(--info)',
      shipped: 'var(--secondary)',
      delivered: 'var(--success)',
      cancelled: 'var(--danger)',
      refunded: 'var(--text-secondary)'
    };
    return colors[status] || 'var(--text-secondary)';
  };

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

  return (
    <div className="admin-orders">
      <div className="admin-header">
        <h1>Order Management</h1>
        <p>View and manage all customer orders</p>
      </div>

      <div className="orders-filters">
        <div className="filter-buttons">
          {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
            <button
              key={status}
              className={`filter-btn ${statusFilter === status ? 'active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <Package size={64} />
          <h2>No Orders Found</h2>
          <p>There are no orders to display.</p>
        </div>
      ) : (
        <div className="orders-grid">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div className="order-info">
                  <h3>Order #{order.order_number}</h3>
                  <p className="order-date">
                    {new Date(order.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                  <p className="order-customer">
                    {order.first_name} {order.last_name} ({order.email})
                  </p>
                </div>
                <div className="order-status" style={{ color: getStatusColor(order.status) }}>
                  {getStatusIcon(order.status)}
                  <span>{order.status}</span>
                </div>
              </div>

              <div className="order-items-preview">
                {order.items && order.items.slice(0, 2).map((item) => (
                  <div key={item.id} className="order-item-preview">
                    {item.product_image_url && (
                      <img src={item.product_image_url} alt={item.product_name} />
                    )}
                    <div>
                      <p className="item-name">{item.product_name}</p>
                      <p className="item-quantity">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}
                {order.items && order.items.length > 2 && (
                  <p className="more-items">+{order.items.length - 2} more items</p>
                )}
              </div>

              <div className="order-totals">
                <div className="total-row">
                  <span>Total Amount:</span>
                  <span className="total-amount">${parseFloat(order.total_amount).toFixed(2)}</span>
                </div>
                <div className="total-row">
                  <span>Payment:</span>
                  <span className={`payment-status ${order.payment_status}`}>
                    {order.payment_status}
                  </span>
                </div>
              </div>

              <div className="order-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => setSelectedOrder(order)}
                >
                  <Eye size={18} />
                  View Details
                </button>
                {order.status === 'pending' && (
                  <button
                    className="btn btn-primary"
                    onClick={() => updateOrderStatus(order.id, 'processing')}
                  >
                    Process Order
                  </button>
                )}
                {order.status === 'processing' && (
                  <button
                    className="btn btn-primary"
                    onClick={() => updateOrderStatus(order.id, 'shipped')}
                  >
                    Mark as Shipped
                  </button>
                )}
                {order.status === 'shipped' && (
                  <button
                    className="btn btn-success"
                    onClick={() => updateOrderStatus(order.id, 'delivered')}
                  >
                    Mark as Delivered
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content order-details" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Order Details - #{selectedOrder.order_number}</h2>
              <button onClick={() => setSelectedOrder(null)} className="close-btn">
                <XCircle size={24} />
              </button>
            </div>

            <div className="order-details-content">
              <div className="detail-section">
                <h3>Customer Information</h3>
                <p><strong>Name:</strong> {selectedOrder.first_name} {selectedOrder.last_name}</p>
                <p><strong>Email:</strong> {selectedOrder.email}</p>
                <p><strong>Shipping Address:</strong> {selectedOrder.shipping_address || 'N/A'}</p>
              </div>

              <div className="detail-section">
                <h3>Order Items</h3>
                <div className="order-items-list">
                  {selectedOrder.items && selectedOrder.items.map((item) => (
                    <div key={item.id} className="order-item-detail">
                      {item.product_image_url && (
                        <img src={item.product_image_url} alt={item.product_name} />
                      )}
                      <div className="item-detail-info">
                        <h4>{item.product_name}</h4>
                        <p>SKU: {item.product_sku}</p>
                        <p>Quantity: {item.quantity} × ${parseFloat(item.price).toFixed(2)}</p>
                      </div>
                      <div className="item-detail-total">
                        ${parseFloat(item.subtotal).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="detail-section">
                <h3>Order Summary</h3>
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span>${parseFloat(selectedOrder.subtotal).toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Tax:</span>
                  <span>${parseFloat(selectedOrder.tax_amount || 0).toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Shipping:</span>
                  <span>${parseFloat(selectedOrder.shipping_amount || 0).toFixed(2)}</span>
                </div>
                <div className="summary-row total">
                  <span>Total:</span>
                  <span>${parseFloat(selectedOrder.total_amount).toFixed(2)}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>Status Management</h3>
                <div className="status-buttons">
                  <button
                    className={`status-btn ${selectedOrder.status === 'pending' ? 'active' : ''}`}
                    onClick={() => updateOrderStatus(selectedOrder.id, 'pending')}
                  >
                    Pending
                  </button>
                  <button
                    className={`status-btn ${selectedOrder.status === 'processing' ? 'active' : ''}`}
                    onClick={() => updateOrderStatus(selectedOrder.id, 'processing')}
                  >
                    Processing
                  </button>
                  <button
                    className={`status-btn ${selectedOrder.status === 'shipped' ? 'active' : ''}`}
                    onClick={() => updateOrderStatus(selectedOrder.id, 'shipped')}
                  >
                    Shipped
                  </button>
                  <button
                    className={`status-btn ${selectedOrder.status === 'delivered' ? 'active' : ''}`}
                    onClick={() => updateOrderStatus(selectedOrder.id, 'delivered')}
                  >
                    Delivered
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;

