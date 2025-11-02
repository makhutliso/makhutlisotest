import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAllReviews, deleteReview } from '../services/api';
import { auth } from '../firebase';

export default function AllReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const user = auth.currentUser;

  async function loadAllReviews() {
    setLoading(true);
    setError('');
    
    try {
      console.log('📚 Loading all reviews...');
      const allReviews = await fetchAllReviews();
      setReviews(allReviews);
      
      if (allReviews.length === 0) {
        setError('No reviews found in the system.');
      }
    } catch (error) {
      console.error('Error loading all reviews:', error);
      setError(`Failed to load reviews: ${error.message}`);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review? This action cannot be undone.')) {
      return;
    }

    setDeletingId(reviewId);
    try {
      const token = await user.getIdToken();
      await deleteReview(token, reviewId);
      
      // Remove the deleted review from the list
      setReviews(reviews.filter(review => review.id !== reviewId));
      
      // Show success message
      setError('Review deleted successfully!');
      setTimeout(() => setError(''), 3000);
    } catch (error) {
      console.error('Error deleting review:', error);
      setError(`Failed to delete review: ${error.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown date';
    
    if (timestamp.seconds) {
      return new Date(timestamp.seconds * 1000).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } else {
      return new Date(timestamp).toLocaleDateString();
    }
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'bg-success';
    if (rating >= 3) return 'bg-warning';
    return 'bg-danger';
  };

  const getRatingText = (rating) => {
    if (rating === 5) return 'Masterpiece';
    if (rating === 4) return 'Excellent';
    if (rating === 3) return 'Good';
    if (rating === 2) return 'Average';
    return 'Poor';
  };

  useEffect(() => {
    loadAllReviews();
  }, []);

  return (
    <div className="all-reviews-page">
      {/* Header Section */}
      <div className="header-section bg-gradient-primary text-white py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h1 className="display-5 fw-bold mb-3">Community Reviews</h1>
              <p className="lead mb-0 opacity-75">
                Discover what fellow cinephiles are saying about movies
              </p>
            </div>
            <div className="col-md-4 text-end">
              <div className="stat-badge bg-white bg-opacity-20 rounded-pill px-4 py-3 d-inline-block">
                <i className="bi bi-chat-text me-2"></i>
                {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-5">
          <div>
            <h2 className="fw-bold text-dark mb-2">All Movie Reviews</h2>
            <p className="text-muted mb-0">
              Read authentic reviews from our community {user && '• You can edit or delete your own reviews'}
            </p>
          </div>
          <div className="d-flex gap-2">
            <button 
              className="btn btn-outline-primary rounded-pill px-4"
              onClick={loadAllReviews}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Refreshing...
                </>
              ) : (
                <>
                  <i className="bi bi-arrow-clockwise me-2"></i>
                  Refresh
                </>
              )}
            </button>
            <Link to="/browse" className="btn btn-primary rounded-pill px-4">
              <i className="bi bi-camera-reels me-2"></i>
              Browse Movies
            </Link>
          </div>
        </div>

        {error && (
          <div className={`alert ${error.includes('successfully') ? 'alert-success' : 'alert-warning'} rounded-3 shadow-sm mb-4`}>
            <i className={`bi ${error.includes('successfully') ? 'bi-check-circle' : 'bi-exclamation-triangle'} me-2`}></i>
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary mb-3" role="status" style={{width: '3rem', height: '3rem'}}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted">Loading movie reviews...</p>
          </div>
        )}

        {!loading && reviews.length > 0 && (
          <div className="row">
            {reviews.map((review) => (
              <div className="col-lg-6 col-xl-4 mb-4" key={review.id}>
                <div className="review-card card border-0 shadow-sm h-100 hover-lift">
                  <div className="card-body d-flex flex-column p-4">
                    {/* Review Header */}
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div className="flex-grow-1 me-3">
                        <h6 className="card-title text-primary mb-1 line-clamp-2 fw-bold">
                          {review.movieTitle || `Movie: ${review.movieId}`}
                        </h6>
                        <div className="d-flex align-items-center">
                          <span className={`rating-badge ${getRatingColor(review.rating)} text-white px-3 py-2 rounded-pill me-2`}>
                            {review.rating} ★
                          </span>
                          <span className="text-muted small">{getRatingText(review.rating)}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Review Body */}
                    <p className="card-text text-dark flex-grow-1 line-clamp-4 mb-3">
                      {review.body}
                    </p>
                    
                    {/* Review Footer */}
                    <div className="mt-auto pt-3 border-top">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div className="d-flex align-items-center">
                          <div className="user-avatar bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2" style={{width: '32px', height: '32px', fontSize: '0.8rem'}}>
                            <i className="bi bi-person"></i>
                          </div>
                          <small className="text-muted fw-medium">
                            {review.userEmail || 'Anonymous Cinephile'}
                          </small>
                        </div>
                        {user && user.uid === review.userId && (
                          <span className="badge bg-info">Your Review</span>
                        )}
                      </div>
                      
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          <i className="bi bi-clock me-1"></i>
                          {formatDate(review.createdAt)}
                        </small>
                        
                        {user && user.uid === review.userId && (
                          <div className="action-buttons">
                            <Link 
                              to={`/edit-review/${review.id}`}
                              state={{ review }}
                              className="btn btn-outline-primary btn-sm me-2 rounded-pill"
                            >
                              <i className="bi bi-pencil me-1"></i>Edit
                            </Link>
                            <button 
                              className="btn btn-outline-danger btn-sm rounded-pill"
                              onClick={() => handleDeleteReview(review.id)}
                              disabled={deletingId === review.id}
                            >
                              {deletingId === review.id ? (
                                <span className="spinner-border spinner-border-sm me-1" />
                              ) : (
                                <i className="bi bi-trash me-1"></i>
                              )}
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && reviews.length === 0 && !error && (
          <div className="text-center py-5">
            <div className="empty-state">
              <i className="bi bi-chat-text display-1 text-muted mb-3"></i>
              <h4 className="text-muted">No Movie Reviews Yet</h4>
              <p className="text-muted mb-4">
                Be the first to write a review and share your cinematic experience!
              </p>
              <Link to="/browse" className="btn btn-primary rounded-pill px-4">
                <i className="bi bi-camera-reels me-2"></i>
                Browse Movies
              </Link>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .bg-gradient-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .hover-lift:hover {
          transform: translateY(-5px);
          transition: transform 0.3s ease;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-4 {
          display: -webkit-box;
          -webkit-line-clamp: 4;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .empty-state {
          max-width: 400px;
          margin: 0 auto;
        }
        .stat-badge {
          backdrop-filter: blur(10px);
        }
        .rating-badge {
          font-weight: 600;
          white-space: nowrap;
        }
        .review-card {
          transition: all 0.3s ease;
          border-radius: 12px;
        }
        .review-card:hover {
          box-shadow: 0 8px 25px rgba(0,0,0,0.15);
        }
        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }
      `}</style>
    </div>
  );
}