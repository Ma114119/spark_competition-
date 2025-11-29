import React, { useState, useEffect } from 'react';
import { Check, X, Star, Package } from 'lucide-react';
import api from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import toast from 'react-hot-toast';
import './AdminReviews.css';

const AdminReviews = () => {
  const [reviewsByProduct, setReviewsByProduct] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedProducts, setExpandedProducts] = useState({});

  useEffect(() => {
    fetchAllReviews();
  }, []);

  const fetchAllReviews = async () => {
    try {
      setLoading(true);
      const response = await api.get(API_ENDPOINTS.REVIEWS.ALL);
      if (response.data && response.data.success !== false) {
        setReviewsByProduct(response.data.data || []);
      } else {
        setReviewsByProduct([]);
        toast.error(response.data?.error || 'Failed to load reviews');
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setReviewsByProduct([]);
      toast.error(error.response?.data?.error || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(API_ENDPOINTS.REVIEWS.APPROVE(id));
      toast.success('Review approved');
      fetchAllReviews();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to approve review');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.put(API_ENDPOINTS.REVIEWS.REJECT(id));
      toast.success('Review rejected');
      fetchAllReviews();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to reject review');
    }
  };

  const toggleProduct = (productId) => {
    setExpandedProducts(prev => ({
      ...prev,
      [productId]: !prev[productId]
    }));
  };

  const getStatusBadge = (status) => {
    const badges = {
      approved: { class: 'status-approved', text: 'Approved' },
      pending: { class: 'status-pending', text: 'Pending' },
      rejected: { class: 'status-rejected', text: 'Rejected' }
    };
    return badges[status] || { class: '', text: status };
  };

  if (loading) {
    return <div className="loading">Loading reviews...</div>;
  }

  return (
    <div className="admin-reviews">
      <div className="admin-header">
        <h1>Manage Reviews</h1>
        <p>View and manage all product reviews</p>
      </div>

      {reviewsByProduct.length === 0 ? (
        <div className="empty-state">
          <Package size={64} />
          <h2>No Reviews Found</h2>
          <p>There are no reviews to display yet.</p>
        </div>
      ) : (
        <div className="reviews-container">
          {reviewsByProduct.map((productGroup) => (
            <div key={productGroup.product_id} className="product-review-group">
              <div 
                className="product-header"
                onClick={() => toggleProduct(productGroup.product_id)}
              >
                <div className="product-info">
                  <Package size={24} />
                  <div>
                    <h3>{productGroup.product_name}</h3>
                    <p className="review-count">
                      {productGroup.reviews.length} review{productGroup.reviews.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <div className="expand-icon">
                  {expandedProducts[productGroup.product_id] ? '−' : '+'}
                </div>
              </div>

              {expandedProducts[productGroup.product_id] && (
                <div className="reviews-list">
                  {productGroup.reviews.map((review) => {
                    const statusBadge = getStatusBadge(review.status);
                    return (
                      <div key={review.id} className="review-card">
                        <div className="review-header">
                          <div className="reviewer-info">
                            <h4>
                              {review.first_name} {review.last_name}
                            </h4>
                            <p className="reviewer-email">{review.email}</p>
                            <p className="review-date">
                              {new Date(review.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="review-meta">
                            <div className="review-rating">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  size={18}
                                  fill={star <= review.rating ? '#fbbf24' : 'none'}
                                  color="#fbbf24"
                                />
                              ))}
                              <span className="rating-value">{review.rating}/5</span>
                            </div>
                            <span className={`status-badge ${statusBadge.class}`}>
                              {statusBadge.text}
                            </span>
                          </div>
                        </div>
                        
                        {review.comment && (
                          <div className="review-comment">
                            <p>{review.comment}</p>
                          </div>
                        )}

                        {review.status === 'pending' && (
                          <div className="review-actions">
                            <button
                              className="btn btn-success"
                              onClick={() => handleApprove(review.id)}
                            >
                              <Check size={18} />
                              Approve
                            </button>
                            <button
                              className="btn btn-danger"
                              onClick={() => handleReject(review.id)}
                            >
                              <X size={18} />
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReviews;
