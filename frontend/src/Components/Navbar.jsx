import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../Components/AuthContext';
import { ThemeContext } from '../Components/ThemeContext';



const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();

  return (
    <nav
      className="navbar navbar-expand-lg shadow-sm px-4"
      style={{ backgroundColor: 'var(--navbar-bg)', color: 'var(--text)' }}
    >
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold text-primary d-flex align-items-center" to="/">
          <img src="/logo.png" alt="FluxPad Logo" style={{ height: '32px', marginRight: '8px' }} />
          FluxPad
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
          <ul className="navbar-nav align-items-center">
            {user ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/" style={{ color: 'var(--text)' }}>Home</Link>
                </li>

                <li className="nav-item">
                  <button
                    className="btn btn-outline-danger ms-2"
                    onClick={() => {
                      logout();
                      navigate('/login');
                    }}
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login" style={{ color: 'var(--text)' }}>Sign In</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/register" style={{ color: 'var(--text)' }}>Sign Up</Link>
                </li>
              </>
            )}
            <li className="nav-item ms-2">
              <button
                className="theme-toggle-btn"
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                {theme === 'light' ? '🌙' : '☀️'}
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
