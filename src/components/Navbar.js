import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getAuth, signOut } from 'firebase/auth';

export default function Navbar() {
  const auth = getAuth();
  const user = auth.currentUser;
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/auth');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const isActiveRoute = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      <nav className="navbar-custom fixed-top">
        <div className="nav-container">
          {/* Brand Logo with Cinematic Style */}
          <Link to="/" className="brand-logo">
            <div className="logo-icon">
              <i className="bi bi-camera-reels"></i>
              <div className="light-effect"></div>
            </div>
            <div className="brand-text">
              <span className="brand-main">CineReview</span>
              <span className="brand-tagline">Your Movie Universe</span>
            </div>
          </Link>
          
          {/* Navigation Menu */}
          <div className="nav-menu">
            <Link 
              to="/" 
              className={`nav-item ${isActiveRoute('/') ? 'nav-active' : ''}`}
            >
              <i className="bi bi-house-door"></i>
              <span className="nav-text">Home</span>
              <div className="nav-indicator"></div>
            </Link>
            
            <Link 
              to="/browse" 
              className={`nav-item ${isActiveRoute('/browse') ? 'nav-active' : ''}`}
            >
              <i className="bi bi-search"></i>
              <span className="nav-text">Browse</span>
              <div className="nav-indicator"></div>
            </Link>
            
            <Link 
              to="/all-reviews" 
              className={`nav-item ${isActiveRoute('/all-reviews') ? 'nav-active' : ''}`}
            >
              <i className="bi bi-chat-text"></i>
              <span className="nav-text">Reviews</span>
              <div className="nav-indicator"></div>
            </Link>
            
            <Link 
              to="/profile" 
              className={`nav-item ${isActiveRoute('/profile') ? 'nav-active' : ''}`}
            >
              <i className="bi bi-person"></i>
              <span className="nav-text">My Reviews</span>
              <div className="nav-indicator"></div>
            </Link>
            
            <Link 
              to="/about" 
              className={`nav-item ${isActiveRoute('/about') ? 'nav-active' : ''}`}
            >
              <i className="bi bi-info-circle"></i>
              <span className="nav-text">About</span>
              <div className="nav-indicator"></div>
            </Link>
          </div>
          
          {/* User Section */}
          <div className="user-section">
            {user ? (
              <div className="user-info">
                <div className="user-avatar">
                  <i className="bi bi-person-circle"></i>
                </div>
                <div className="user-details">
                  <span className="user-email">{user.email}</span>
                </div>
                <button 
                  className="logout-btn"
                  onClick={handleLogout}
                  title="Logout"
                >
                  <i className="bi bi-box-arrow-right"></i>
                </button>
              </div>
            ) : (
              <Link to="/auth" className="login-btn">
                <i className="bi bi-box-arrow-in-right"></i>
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
        
        {/* Ambient Light Effect */}
        <div className="ambient-light"></div>
      </nav>

      <style jsx>{`
        .navbar-custom {
          background: linear-gradient(
            135deg,
            rgba(10, 10, 20, 0.95) 0%,
            rgba(20, 20, 40, 0.95) 50%,
            rgba(10, 10, 20, 0.95) 100%
          );
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          padding: 0.75rem 0;
          position: relative;
          overflow: hidden;
        }

        .nav-container {
          display: flex;
          align-items: center;
          justify-content: space-between;
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        /* Brand Logo Styles */
        .brand-logo {
          display: flex;
          align-items: center;
          text-decoration: none;
          transition: all 0.3s ease;
          position: relative;
          z-index: 2;
        }

        .brand-logo:hover {
          transform: translateY(-2px);
        }

        .logo-icon {
          position: relative;
          width: 45px;
          height: 45px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 12px;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
          overflow: hidden;
        }

        .logo-icon i {
          font-size: 1.4rem;
          color: white;
          z-index: 2;
          position: relative;
        }

        .light-effect {
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .brand-logo:hover .light-effect {
          opacity: 1;
        }

        .brand-text {
          display: flex;
          flex-direction: column;
        }

        .brand-main {
          font-size: 1.5rem;
          font-weight: 800;
          background: linear-gradient(135deg, #fff 0%, #a8c0ff 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
        }

        .brand-tagline {
          font-size: 0.7rem;
          color: rgba(255, 255, 255, 0.6);
          font-weight: 300;
          letter-spacing: 1px;
          margin-top: 2px;
        }

        /* Navigation Menu */
        .nav-menu {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          position: relative;
          z-index: 2;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          text-decoration: none;
          color: rgba(255, 255, 255, 0.7);
          border-radius: 12px;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid transparent;
        }

        .nav-item:hover {
          color: #fff;
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.2);
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
        }

        .nav-item.nav-active {
          color: #fff;
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%);
          border-color: rgba(102, 126, 234, 0.5);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
        }

        .nav-item i {
          font-size: 1.1rem;
          transition: all 0.3s ease;
        }

        .nav-item.nav-active i {
          color: #a8c0ff;
        }

        .nav-text {
          font-weight: 500;
          font-size: 0.9rem;
          white-space: nowrap;
        }

        .nav-indicator {
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 2px;
          background: linear-gradient(90deg, #667eea, #764ba2);
          transition: width 0.3s ease;
        }

        .nav-item.nav-active .nav-indicator {
          width: 80%;
        }

        /* User Section */
        .user-section {
          display: flex;
          align-items: center;
          position: relative;
          z-index: 2;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.5rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.3s ease;
        }

        .user-info:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .user-avatar {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 1.2rem;
        }

        .user-details {
          display: flex;
          flex-direction: column;
        }

        .user-email {
          color: rgba(255, 255, 255, 0.9);
          font-size: 0.85rem;
          font-weight: 500;
          white-space: nowrap;
        }

        .logout-btn {
          background: rgba(255, 59, 48, 0.2);
          border: 1px solid rgba(255, 59, 48, 0.3);
          color: rgba(255, 255, 255, 0.8);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .logout-btn:hover {
          background: rgba(255, 59, 48, 0.3);
          border-color: rgba(255, 59, 48, 0.5);
          color: white;
          transform: scale(1.1);
        }

        .login-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-decoration: none;
          border-radius: 12px;
          font-weight: 500;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }

        .login-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.6);
          color: white;
        }

        /* Ambient Light Effect */
        .ambient-light {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: radial-gradient(
            ellipse at top,
            rgba(102, 126, 234, 0.1) 0%,
            transparent 50%
          );
          pointer-events: none;
          z-index: 1;
        }

        /* Mobile Responsive */
        @media (max-width: 1024px) {
          .nav-container {
            padding: 0 1rem;
          }
          
          .nav-text {
            display: none;
          }
          
          .nav-item {
            padding: 0.75rem;
          }
          
          .brand-tagline {
            display: none;
          }
          
          .user-email {
            display: none;
          }
        }

        @media (max-width: 768px) {
          .nav-menu {
            gap: 0.25rem;
          }
          
          .nav-item {
            padding: 0.6rem;
          }
          
          .brand-main {
            font-size: 1.2rem;
          }
          
          .logo-icon {
            width: 38px;
            height: 38px;
          }
        }

        /* Animation for navbar entrance */
        @keyframes slideDown {
          from {
            transform: translateY(-100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .navbar-custom {
          animation: slideDown 0.5s ease-out;
        }
      `}</style>
    </>
  );
}