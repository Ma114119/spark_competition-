import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Star, ArrowLeft, Plus, Minus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import toast from 'react-hot-toast';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await api.get(API_ENDPOINTS.PRODUCTS.BY_ID(id));
      if (response.data.success) {
        setProduct(response.data.data);
      } else {
        toast.error('Product not found');
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    try {
      await api.post(API_ENDPOINTS.CART.ADD, {
        product_id: id,
        quantity
      });
      toast.success('Product added to cart!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add to cart');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to submit a review');
      return;
    }

    try {
      await api.post(API_ENDPOINTS.REVIEWS.CREATE, {
        product_id: id,
        rating: reviewRating,
        comment: reviewComment
      });
      toast.success('Review submitted! It will be visible after admin approval.');
      setReviewComment('');
      setShowReviewForm(false);
      fetchProduct();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit review');
    }
  };

  if (loading) {
    return <div className="loading">Loading product...</div>;
  }

  if (!product) {
    return <div className="loading">Product not found</div>;
  }

  return (
    <div className="product-detail">
      <Link to="/products" className="back-link">
        <ArrowLeft size={20} />
        Back to Products
      </Link>

      <div className="product-detail-container">
        <div className="product-images">
          {product.images && product.images.length > 0 ? (
            <img src={product.images[0].image_url} alt={product.name} />
          ) : (
            <div className="no-image">No Image</div>
          )}
        </div>

        <div className="product-info">
          <h1>{product.name}</h1>
          {product.category_name && (
            <span className="category-badge">{product.category_name}</span>
          )}
          
          <div className="product-rating">
            <Star size={20} fill="#fbbf24" color="#fbbf24" />
            <span>{product.rating || 0}</span>
            {product.rating_count > 0 && (
              <span className="rating-count">({product.rating_count} reviews)</span>
            )}
          </div>

          <div className="product-price">${parseFloat(product.price).toFixed(2)}</div>

          <p className="product-description">{product.description || 'No description available'}</p>

          <div className="product-actions">
            <div className="quantity-selector">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                <Minus size={18} />
              </button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}>
                <Plus size={18} />
              </button>
            </div>
            <button
              className="btn btn-primary"
              onClick={handleAddToCart}
              disabled={!product.stock_quantity || product.stock_quantity === 0}
            >
              <ShoppingCart size={20} />
              Add to Cart
            </button>
          </div>

          {product.stock_quantity === 0 && (
            <div className="out-of-stock">Out of Stock</div>
          )}
        </div>
      </div>

      <div className="reviews-section">
        <div className="reviews-header">
          <h2>Reviews</h2>
          {isAuthenticated && (
            <button className="btn btn-secondary" onClick={() => setShowReviewForm(!showReviewForm)}>
              Write a Review
            </button>
          )}
        </div>

        {showReviewForm && (
          <form className="review-form" onSubmit={handleSubmitReview}>
            <div className="form-group">
              <label>Rating</label>
              <div className="rating-input">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className={star <= reviewRating ? 'active' : ''}
                  >
                    <Star size={24} fill={star <= reviewRating ? '#fbbf24' : 'none'} />
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Comment</label>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows="4"
                className="input"
                placeholder="Write your review..."
              />
            </div>
            <button type="submit" className="btn btn-primary">Submit Review</button>
          </form>
        )}

        <div className="reviews-list">
          {product.reviews && product.reviews.length > 0 ? (
            product.reviews.map((review) => (
              <div key={review.id} className="review-item">
                <div className="review-header">
                  <div>
                    <strong>{review.first_name} {review.last_name}</strong>
                    <div className="review-rating">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={16}
                          fill={star <= review.rating ? '#fbbf24' : 'none'}
                          color="#fbbf24"
                        />
                      ))}
                    </div>
                  </div>
                  <span className="review-date">
                    {new Date(review.created_at).toLocaleDateString()}
                  </span>
                </div>
                {review.comment && <p className="review-comment">{review.comment}</p>}
              </div>
            ))
          ) : (
            <p className="no-reviews">No reviews yet. Be the first to review!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;

