import React, { useEffect, useState, useCallback } from 'react';
import { auth } from '../firebase';
import { deleteReview, fetchUserReviews } from '../services/api';

export default function Profile() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [backendStatus, setBackendStatus] = useState('checking');
  const [indexError, setIndexError] = useState(false);
  const user = auth.currentUser;

  const testBackendConnection = async () => {
    try {
      const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:4000';
      const response = await fetch(`${API_BASE}/api/health`);
      if (response.ok) {
        setBackendStatus('connected');
        return true;
      } else {
        setBackendStatus('failed');
        return false;
      }
    } catch (error) {
      console.error('Backend connection test failed:', error);
      setBackendStatus('failed');
      return false;
    }
  };

  const loadMyReviews = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    setError('');
    setIndexError(false);
    
    const isBackendConnected = await testBackendConnection();
    
    if (!isBackendConnected) {
      setError('Backend server is not running. Please start your backend server on port 4000.');
      setLoading(false);
      return;
    }

    try {
      console.log('Loading reviews for user:', user.uid);
      
      const userReviews = await fetchUserReviews(user.uid);
      console.log('Fetched reviews:', userReviews);
      
      setReviews(userReviews);
      
      if (userReviews.length === 0) {
        setError('No movie reviews found. Start by reviewing some movies!');
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
      
      // Handle index error specifically
      if (error.message.includes('index') || 
          error.message.includes('FAILED_PRECONDITION') ||
          error.message.includes('requires an index')) {
        setIndexError(true);
        setError('Database configuration required. The admin needs to create a Firestore index for user reviews.');
      } else {
        setError('Failed to load reviews. Please try again.');
      }
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadMyReviews();
  }, [loadMyReviews]);

  async function handleDelete(reviewId) {
    if (!user || !reviewId) return;
    
    if (!window.confirm('Are you sure you want to delete this movie review?')) return;
    
    try {
      const token = await user.getIdToken();
      await deleteReview(token, reviewId);
      await loadMyReviews();
    } catch (error) {
      console.error('Error deleting review:', error);
      alert('Error deleting review. Please try again.');
    }
  }

  const handleRetryWithIndexInfo = () => {
    setIndexError(false);
    setError('');
    loadMyReviews();
  };

  if (!user) {
    return (
      <div className="alert alert-warning text-center rounded-3 shadow-sm">
        <i className="bi bi-exclamation-triangle me-2"></i>
        Please sign in to see your movie reviews.
      </div>
    );
  }

  return (
    <div className="profile-page">
      {/* Header Section */}
      <div className="header-section bg-gradient-primary text-white py-4 mb-4">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h1 className="display-6 fw-bold mb-2">My Movie Reviews</h1>
              <p className="lead mb-0 opacity-75">
                Welcome back, {user.email}! Manage your cinematic reviews here.
              </p>
            </div>
            <div className="col-md-4 text-end">
              <div className="stat-badge bg-white bg-opacity-20 rounded-pill px-3 py-2 d-inline-block">
                <i className="bi bi-chat-text me-2"></i>
                {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Backend Status */}
        {backendStatus === 'failed' && (
          <div className="alert alert-danger rounded-3 shadow-sm mb-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-exclamation-triangle display-6 me-3"></i>
              <div>
                <strong>Backend Connection Issue:</strong> 
                <p className="mb-0">
                  Cannot connect to the backend server. Please make sure your backend is running on port 4000.
                  <br />
                  <small>Run: <code>node server.js</code> in your backend directory</small>
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Index Error Message */}
        {indexError && (
          <div className="alert alert-warning rounded-3 shadow-sm mb-4">
            <div className="d-flex align-items-start">
              <i className="bi bi-database display-6 text-warning me-3"></i>
              <div className="flex-grow-1">
                <h5 className="alert-heading mb-2">Database Configuration Required</h5>
                <p className="mb-3">
                  The application needs a Firestore composite index to display your reviews properly. 
                  This is a one-time setup that the administrator needs to complete.
                </p>
                <div className="bg-light p-3 rounded-2 mb-3">
                  <h6 className="fw-semibold mb-2">To fix this:</h6>
                  <ol className="mb-0 small">
                    <li className="mb-1">Go to <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="fw-semibold">Firebase Console</a></li>
                    <li className="mb-1">Select your project <code>test-8f85b</code></li>
                    <li className="mb-1">Navigate to <strong>Firestore Database → Indexes → Composite</strong></li>
                    <li className="mb-1">Create an index for collection <code>reviews</code> with fields:
                      <ul className="mt-1 mb-0">
                        <li><code>userId</code> (Ascending)</li>
                        <li><code>createdAt</code> (Descending)</li>
                      </ul>
                    </li>
                    <li>Wait a few minutes for the index to build, then refresh this page</li>
                  </ol>
                </div>
                <div className="d-flex gap-2 flex-wrap">
                  <button 
                    className="btn btn-outline-primary btn-sm"
                    onClick={handleRetryWithIndexInfo}
                  >
                    <i className="bi bi-arrow-clockwise me-1"></i>
                    Check Again
                  </button>
                  <a 
                    href="https://console.firebase.google.com/v1/r/project/test-8f85b/firestore/indexes?create_composite=Ckpwcm9qZWN0cy90ZXN0LThmODViL2RhdGFiYXNlcy8oZGVmYXVsdCkvY29sbGVjdGlvbkdyb3Vwcy9yZXZpZXdzL2luZGV4ZXMvXxABGgoKBnVzZXJJZBABGg0KCWNyZWF0ZWRBdBACGgwKCF9fbmFtZV9fEAI"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    <i className="bi bi-wrench me-1"></i>
                    Create Index (Auto)
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Regular Error Message */}
        {error && backendStatus === 'connected' && !indexError && (
          <div className="alert alert-warning rounded-3 shadow-sm">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {error}
            <button 
              type="button" 
              className="btn-close" 
              onClick={() => setError('')}
              aria-label="Close"
            ></button>
          </div>
        )}
        
        {/* Loading State */}
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary mb-3" style={{width: '3rem', height: '3rem'}}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted">
              {backendStatus === 'checking' ? 'Checking backend connection...' : 'Loading your movie reviews...'}
            </p>
          </div>
        )}
        
        {/* No Reviews State */}
        {!loading && reviews.length === 0 && backendStatus === 'connected' && !error && !indexError && (
          <div className="text-center py-5">
            <div className="empty-state">
              <i className="bi bi-chat-text display-1 text-muted mb-3"></i>
              <h4 className="text-muted">No Movie Reviews Yet</h4>
              <p className="text-muted mb-3">
                You haven't written any movie reviews yet. Here's how to get started:
              </p>
              <div className="row justify-content-center mb-4">
                <div className="col-md-8">
                  <div className="card border-0 bg-light">
                    <div className="card-body">
                      <ol className="text-start mb-0">
                        <li className="mb-2">Go to <strong>Browse Movies</strong> page</li>
                        <li className="mb-2">Click on any movie that interests you</li>
                        <li className="mb-2">On the movie details page, write your review in the form</li>
                        <li>Submit your review and it will appear here!</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
              <a href="/browse" className="btn btn-primary btn-lg rounded-pill px-4">
                <i className="bi bi-camera-reels me-2"></i>
                Browse Movies & Write First Review
              </a>
            </div>
          </div>
        )}
        
        {/* Reviews List */}
        {!loading && reviews.length > 0 && (
          <div className="reviews-section">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="fw-bold text-dark">Your Reviews ({reviews.length})</h2>
              <button 
                className="btn btn-outline-primary rounded-pill"
                onClick={loadMyReviews}
                disabled={loading}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>
                Refresh
              </button>
            </div>
            
            <div className="row">
              {reviews.map((review) => (
                <div className="col-12 mb-4" key={review.id}>
                  <div className="review-card card border-0 shadow-sm hover-lift">
                    <div className="card-body p-4">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className="flex-grow-1">
                          <h5 className="card-title text-primary mb-1">
                            {review.movieTitle || `Movie: ${review.movieId}`}
                          </h5>
                          <div className="d-flex align-items-center flex-wrap">
                            <span className="rating-badge bg-warning text-dark me-2 mb-1 px-3 py-2 rounded-pill">
                              {review.rating} ★ Rating
                            </span>
                            <small className="text-muted mb-1">
                              Review ID: {review.id.substring(0, 8)}...
                            </small>
                          </div>
                        </div>
                        <button 
                          className="btn btn-outline-danger btn-sm rounded-pill"
                          onClick={() => handleDelete(review.id)}
                          title="Delete this movie review"
                        >
                          <i className="bi bi-trash me-1"></i>Delete
                        </button>
                      </div>
                      
                      <p className="card-text bg-light p-3 rounded-3">{review.body}</p>
                      
                      <div className="d-flex justify-content-between align-items-center mt-3">
                        <small className="text-muted">
                          <i className="bi bi-clock me-1"></i>
                          <strong>Reviewed on:</strong> {review.createdAt ? 
                            new Date(review.createdAt.seconds * 1000).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : 
                            'Recently'
                          }
                        </small>
                        <small className="text-muted">
                          <i className="bi bi-person me-1"></i>
                          <strong>User:</strong> {review.userEmail || user.email}
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Debug Information */}
        <div className="mt-4 p-4 bg-light rounded-3 small">
          <h6 className="fw-semibold mb-3">Debug Information:</h6>
          <div className="row">
            <div className="col-md-6">
              <ul className="list-unstyled mb-0">
                <li className="mb-1"><strong>User ID:</strong> {user.uid}</li>
                <li className="mb-1"><strong>Backend URL:</strong> {process.env.REACT_APP_API_BASE || 'http://localhost:4000'}</li>
              </ul>
            </div>
            <div className="col-md-6">
              <ul className="list-unstyled mb-0">
                <li className="mb-1">
                  <strong>Backend Status:</strong> 
                  <span className={`badge ms-2 ${
                    backendStatus === 'connected' ? 'bg-success' : 
                    backendStatus === 'failed' ? 'bg-danger' : 'bg-warning'
                  }`}>
                    {backendStatus}
                  </span>
                </li>
                <li className="mb-1">
                  <strong>Index Status:</strong> 
                  <span className={`badge ms-2 ${
                    indexError ? 'bg-warning' : 'bg-success'
                  }`}>
                    {indexError ? 'Index Required' : 'OK'}
                  </span>
                </li>
                <li className="mb-1"><strong>Movie Reviews Count:</strong> {reviews.length}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .bg-gradient-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .hover-lift:hover {
          transform: translateY(-3px);
          transition: transform 0.3s ease;
        }
        .stat-badge {
          backdrop-filter: blur(10px);
        }
        .rating-badge {
          font-weight: 600;
        }
        .empty-state {
          max-width: 600px;
          margin: 0 auto;
        }
      `}</style>
    </div>
  );
}