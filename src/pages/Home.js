import React from 'react';
import { Link } from 'react-router-dom';
import { getAuth } from 'firebase/auth';

export default function Home() {
  const auth = getAuth();
  const currentUser = auth.currentUser;

  const features = [
    {
      icon: 'bi-search',
      title: 'Discover Movies',
      description: 'Explore thousands of movies across all genres and eras',
      color: 'primary',
      link: '/browse'
    },
    {
      icon: 'bi-chat-text',
      title: 'Read Reviews',
      description: 'See what other cinephiles are saying about movies',
      color: 'success',
      link: '/all-reviews'
    },
    {
      icon: 'bi-pencil',
      title: 'Share Thoughts',
      description: 'Write your own reviews and rate your movie experiences',
      color: 'warning',
      link: '/browse'
    },
    {
      icon: 'bi-collection',
      title: 'Manage Content',
      description: 'Organize and edit your reviews in one place',
      color: 'info',
      link: '/profile'
    }
  ];

  const stats = [
    { number: '10K+', label: 'Movies' },
    { number: '50K+', label: 'Reviews' },
    { number: '5K+', label: 'Users' },
    { number: '100+', label: 'Genres' }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section bg-gradient-dark text-white py-5">
        <div className="container">
          <div className="row align-items-center min-vh-50 py-5">
            <div className="col-lg-6">
              <div className="hero-content">
                <div className="badge bg-primary bg-opacity-20 text-primary px-3 py-2 rounded-pill mb-3">
                  🎬 Welcome to CineReview
                </div>
                <h1 className="display-4 fw-bold mb-4">
                  Discover, Review & 
                  <span className="text-gradient-primary"> Share</span> 
                  Your Movie Experiences
                </h1>
                <p className="lead mb-4 opacity-75">
                  {currentUser ? `Hello, ${currentUser.email}! ` : ''}
                  Join our community of movie enthusiasts. Explore thousands of films, 
                  read authentic reviews, and share your cinematic journey with fellow cinephiles.
                </p>
                <div className="d-flex flex-wrap gap-3">
                  <Link to="/browse" className="btn btn-primary btn-lg px-4 py-2 rounded-pill shadow">
                    <i className="bi bi-play-circle me-2"></i>
                    Start Exploring
                  </Link>
                  <Link to="/all-reviews" className="btn btn-outline-light btn-lg px-4 py-2 rounded-pill">
                    <i className="bi bi-chat-left-text me-2"></i>
                    Read Reviews
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hero-visual text-center">
                <div className="floating-cards">
                  <div className="card card-1 shadow-lg">
                    <div className="card-body p-3">
                      <div className="rating-badge bg-warning text-dark">8.9★</div>
                      <h6 className="mb-1">Inception</h6>
                      <small className="text-muted">Sci-Fi • 2010</small>
                    </div>
                  </div>
                  <div className="card card-2 shadow-lg">
                    <div className="card-body p-3">
                      <div className="rating-badge bg-warning text-dark">9.3★</div>
                      <h6 className="mb-1">The Shawshank Redemption</h6>
                      <small className="text-muted">Drama • 1994</small>
                    </div>
                  </div>
                  <div className="card card-3 shadow-lg">
                    <div className="card-body p-3">
                      <div className="rating-badge bg-warning text-dark">9.0★</div>
                      <h6 className="mb-1">The Dark Knight</h6>
                      <small className="text-muted">Action • 2008</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section py-4 bg-light">
        <div className="container">
          <div className="row g-4">
            {stats.map((stat, index) => (
              <div key={index} className="col-6 col-md-3">
                <div className="text-center">
                  <h3 className="fw-bold text-primary mb-1">{stat.number}</h3>
                  <p className="text-muted mb-0">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold mb-3">Why Choose CineReview?</h2>
            <p className="lead text-muted">Everything you need for your cinematic journey</p>
          </div>
          
          <div className="row g-4">
            {features.map((feature, index) => (
              <div key={index} className="col-md-6 col-lg-3">
                <div className="feature-card card border-0 shadow-sm h-100 hover-lift">
                  <div className="card-body text-center p-4">
                    <div className={`feature-icon bg-${feature.color} bg-opacity-10 text-${feature.color} rounded-3 p-3 mx-auto mb-3`}>
                      <i className={`bi ${feature.icon} fs-2`}></i>
                    </div>
                    <h5 className="card-title fw-semibold">{feature.title}</h5>
                    <p className="card-text text-muted small">{feature.description}</p>
                    <Link to={feature.link} className={`btn btn-outline-${feature.color} btn-sm mt-auto`}>
                      Explore
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section py-5 bg-gradient-primary text-white">
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-lg-8">
              <h2 className="display-6 fw-bold mb-3">Ready to Start Your Cinematic Journey?</h2>
              <p className="lead mb-4 opacity-75">
                Join thousands of movie lovers sharing their experiences and discovering new films every day.
              </p>
              <div className="d-flex flex-wrap justify-content-center gap-3">
                <Link to="/browse" className="btn btn-light btn-lg px-4 py-2 rounded-pill">
                  <i className="bi bi-camera-reels me-2"></i>
                  Browse Movies
                </Link>
                <Link to="/all-reviews" className="btn btn-outline-light btn-lg px-4 py-2 rounded-pill">
                  <i className="bi bi-chat-left-text me-2"></i>
                  Read Reviews
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        .hero-section {
          background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
        }
        .bg-gradient-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .bg-gradient-dark {
          background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
        }
        .text-gradient-primary {
          background: linear-gradient(135deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .min-vh-50 {
          min-height: 50vh;
        }
        .floating-cards {
          position: relative;
          height: 300px;
        }
        .floating-cards .card {
          position: absolute;
          border-radius: 12px;
          transition: transform 0.3s ease;
        }
        .card-1 {
          top: 20px;
          left: 10px;
          transform: rotate(-5deg);
          z-index: 3;
        }
        .card-2 {
          top: 60px;
          right: 20px;
          transform: rotate(3deg);
          z-index: 2;
        }
        .card-3 {
          bottom: 30px;
          left: 50%;
          transform: translateX(-50%) rotate(2deg);
          z-index: 1;
        }
        .floating-cards:hover .card-1 {
          transform: rotate(-5deg) translateY(-5px);
        }
        .floating-cards:hover .card-2 {
          transform: rotate(3deg) translateY(-5px);
        }
        .floating-cards:hover .card-3 {
          transform: translateX(-50%) rotate(2deg) translateY(-5px);
        }
        .rating-badge {
          position: absolute;
          top: -8px;
          right: -8px;
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        .hover-lift:hover {
          transform: translateY(-5px);
          transition: transform 0.3s ease;
        }
        .feature-icon {
          transition: transform 0.3s ease;
        }
        .feature-card:hover .feature-icon {
          transform: scale(1.1);
        }
      `}</style>
    </div>
  );
}