import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Zap, Shield, CheckCircle, TrendingUp, Heart, Award } from 'lucide-react';
import './Home.css';

const Home = () => {
  return (
    <div className="home-container">
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <span>✨ New Collection Available</span>
          </div>
          <h1 className="hero-title">
            Welcome to <span className="gradient-text">Online Shopping</span>
          </h1>
          <p className="hero-subtitle">
            Discover amazing products at unbeatable prices. Shop the latest trends and enjoy fast, secure delivery.
          </p>

          <div className="hero-actions">
            <Link to="/products" className="btn btn-primary btn-large">
              <ShoppingBag size={20} />
              Shop Now
            </Link>
            <Link to="/register" className="btn btn-secondary btn-large">
              Create Account
            </Link>
          </div>

          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-number">10K+</div>
              <div className="stat-label">Happy Customers</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">5K+</div>
              <div className="stat-label">Products</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">99%</div>
              <div className="stat-label">Satisfaction</div>
            </div>
          </div>
        </div>
      </div>

      <div className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Why Choose Us?</h2>
            <p className="section-subtitle">Experience shopping like never before</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <Zap className="feature-icon" size={48} />
              </div>
              <h3>Lightning Fast Delivery</h3>
              <p>Get your orders delivered to your doorstep in record time. We ensure quick and safe delivery.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <Shield className="feature-icon" size={48} />
              </div>
              <h3>Secure Payments</h3>
              <p>Your transactions are protected with bank-level encryption. Shop with complete peace of mind.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <Award className="feature-icon" size={48} />
              </div>
              <h3>Premium Quality</h3>
              <p>We curate only the finest products. Quality guaranteed on every purchase you make.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <TrendingUp className="feature-icon" size={48} />
              </div>
              <h3>Best Prices</h3>
              <p>Competitive pricing with regular discounts and special offers. Get more value for your money.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <Heart className="feature-icon" size={48} />
              </div>
              <h3>24/7 Support</h3>
              <p>Our customer service team is always ready to help. We're here for you anytime you need us.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <CheckCircle className="feature-icon" size={48} />
              </div>
              <h3>Easy Returns</h3>
              <p>Not satisfied? Return any product within 30 days. Hassle-free returns and refunds.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="cta-section">
        <div className="container">
          <h2>Ready to Start Shopping?</h2>
          <p>Join thousands of satisfied customers and discover amazing deals today!</p>
          <Link to="/products" className="btn btn-primary btn-large">
            <ShoppingBag size={20} />
            Browse All Products
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
