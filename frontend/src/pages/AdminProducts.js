import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, X, Image as ImageIcon } from 'lucide-react';
import api from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import toast from 'react-hot-toast';
import './AdminProducts.css';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    category_id: '',
    status: 'active',
    image_url: '' // New field for image URL
  });
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get(API_ENDPOINTS.PRODUCTS.LIST, {
        params: { search: search || undefined, limit: 50, page: 1 }
      });
      if (response.data && response.data.success !== false) {
        setProducts(response.data.data || response.data || []);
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

  const handleImageUrlChange = (url) => {
    setFormData({ ...formData, image_url: url });
    setImagePreview(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const productData = { ...formData };
      
      // Create or update product (backend handles image_url automatically)
      if (editingProduct) {
        await api.put(API_ENDPOINTS.PRODUCTS.BY_ID(editingProduct.id), productData);
      } else {
        await api.post(API_ENDPOINTS.PRODUCTS.LIST, productData);
      }

      toast.success(editingProduct ? 'Product updated successfully' : 'Product created successfully');
      setShowForm(false);
      setEditingProduct(null);
      setFormData({ name: '', description: '', price: '', stock_quantity: '', category_id: '', status: 'active', image_url: '' });
      setImagePreview('');
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save product');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock_quantity: product.stock_quantity,
      category_id: product.category_id || '',
      status: product.status || 'active',
      image_url: product.main_image || ''
    });
    setImagePreview(product.main_image || '');
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      await api.delete(API_ENDPOINTS.PRODUCTS.BY_ID(id));
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete product');
    }
  };

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  return (
    <div className="admin-products">
      <div className="admin-header">
        <h1>Manage Products</h1>
        <button className="btn btn-primary" onClick={() => {
          setShowForm(true);
          setEditingProduct(null);
          setFormData({ name: '', description: '', price: '', stock_quantity: '', category_id: '', status: 'active', image_url: '' });
          setImagePreview('');
        }}>
          <Plus size={20} />
          Add Product
        </button>
      </div>

      <div className="search-bar">
        <Search size={20} />
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setShowForm(false)} className="close-btn">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input"
                  rows="4"
                />
              </div>
              <div className="form-group">
                <label>Product Image URL</label>
                <div className="image-url-input">
                  <ImageIcon size={20} />
                  <input
                    type="url"
                    placeholder="Paste image URL from Google or any source..."
                    value={formData.image_url}
                    onChange={(e) => handleImageUrlChange(e.target.value)}
                    className="input"
                  />
                </div>
                {imagePreview && (
                  <div className="image-preview">
                    <img src={imagePreview} alt="Preview" onError={() => setImagePreview('')} />
                    <p className="preview-note">Image Preview</p>
                  </div>
                )}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="input"
                  />
                </div>
                <div className="form-group">
                  <label>Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                    className="input"
                  />
                </div>
              </div>
              {editingProduct && (
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="input"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              )}
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="products-table">
        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-data">No products found</td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id}>
                  <td>
                    {product.main_image ? (
                      <img src={product.main_image} alt={product.name} className="product-thumb" />
                    ) : (
                      <div className="product-thumb-placeholder">No Image</div>
                    )}
                  </td>
                  <td>{product.name}</td>
                  <td>${parseFloat(product.price).toFixed(2)}</td>
                  <td>{product.stock_quantity}</td>
                  <td>
                    <span className={`status-badge ${product.status === 'active' ? 'active' : 'inactive'}`}>
                      {product.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button onClick={() => handleEdit(product)} className="btn-icon">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="btn-icon danger">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminProducts;
