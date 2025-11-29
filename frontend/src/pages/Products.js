import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import toast from 'react-hot-toast';
import './Products.css';

const Products = () => {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });

  useEffect(() => {
    fetchProducts();
  }, [pagination.page, search]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get(API_ENDPOINTS.PRODUCTS.LIST, {
        params: { page: pagination.page, limit: 12, search: search || undefined }
      });
      if (response.data && response.data.success !== false) {
        setProducts(response.data.data || response.data || []);
        setPagination(response.data.pagination || { page: 1, pages: 1 });
      } else {
        setProducts([]);
        toast.error(response.data?.error || 'Failed to load products');
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
      const errorMsg = error.response?.data?.error || error.message || 'Failed to load products';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    try {
      await api.post(API_ENDPOINTS.CART.ADD, {
        product_id: productId,
        quantity: 1
      });
      toast.success('Product added to cart!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add to cart');
    }
  };

  return (
    <div className="products-page">
      <div className="products-header">
        <h1>Our Products</h1>
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPagination({ ...pagination, page: 1 });
            }}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="no-products">No products found</div>
      ) : (
        <>
          <div className="products-grid">
            {products.map((product) => (
              <div key={product.id} className="product-card">
                {product.main_image && (
                  <div className="product-image">
                    <img src={product.main_image} alt={product.name} />
                  </div>
                )}
                <div className="product-info">
                  <h3>{product.name}</h3>
                  {product.category_name && (
                    <span className="product-category">{product.category_name}</span>
                  )}
                  <div className="product-rating">
                    <Star size={16} fill="#fbbf24" color="#fbbf24" />
                    <span>{product.rating || 0}</span>
                    {product.rating_count > 0 && (
                      <span className="rating-count">({product.rating_count})</span>
                    )}
                  </div>
                  <div className="product-price">${parseFloat(product.price).toFixed(2)}</div>
                  <div className="product-actions">
                    <Link to={`/products/${product.id}`} className="btn btn-secondary">
                      View Details
                    </Link>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleAddToCart(product.id)}
                      disabled={!product.stock_quantity || product.stock_quantity === 0}
                    >
                      <ShoppingCart size={18} />
                      Add to Cart
                    </button>
                  </div>
                  {product.stock_quantity === 0 && (
                    <span className="out-of-stock">Out of Stock</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                disabled={pagination.page === 1}
                onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
              >
                Previous
              </button>
              <span>
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                disabled={pagination.page === pagination.pages}
                onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Products;

