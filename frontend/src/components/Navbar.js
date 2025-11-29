import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Home, LogOut, User, ShoppingCart, Package, Users, 
  MessageSquare, Moon, Sun, Menu, X, ShoppingBag, Receipt
} from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = isAuthenticated
    ? user?.role === 'admin'
      ? [
          { path: '/', label: 'Home', icon: Home },
          { path: '/products', label: 'Products', icon: ShoppingBag },
          { path: '/admin/products', label: 'Manage Products', icon: Package },
          { path: '/admin/users', label: 'Users', icon: Users },
          { path: '/admin/orders', label: 'Orders', icon: Receipt },
          { path: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
        ]
      : [
          { path: '/', label: 'Home', icon: Home },
          { path: '/products', label: 'Products', icon: ShoppingBag },
          { path: '/cart', label: 'Cart', icon: ShoppingCart },
          { path: '/customer', label: 'Dashboard', icon: User },
        ]
    : [
        { path: '/', label: 'Home', icon: Home },
        { path: '/products', label: 'Products', icon: ShoppingBag },
      ];

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <ShoppingBag size={24} />
          <span>Online Shop</span>
        </Link>

        <div className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`navbar-link ${isActive(link.path) ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <link.icon size={18} />
              <span>{link.label}</span>
            </Link>
          ))}

          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className={`navbar-link ${isActive('/profile') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <User size={18} />
                <span>{user?.name}</span>
              </Link>
              <button onClick={handleLogout} className="navbar-link logout-btn">
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-secondary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Register
              </Link>
            </>
          )}

          <button
            onClick={toggleTheme}
            className="theme-toggle"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
        </div>

        <button
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
