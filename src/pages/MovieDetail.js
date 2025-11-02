import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { fetchReviewsByMovie, createReview, getMovieDetails } from '../services/api';
import { auth } from '../firebase';

export default function MovieDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(location.state?.movie || null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const user = auth.currentUser;

  useEffect(() => {
    const loadMovieData = async () => {
      setLoading(true);
      try {
        if (!movie) {
          const movieData = await getMovieDetails(id);
          setMovie(movieData);
        }
        
        const reviewsData = await fetchReviewsByMovie(id);
        setReviews(reviewsData);
      } catch (error) {
        console.error('Error loading movie data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMovieData();
  }, [id, movie]);

  async function submitReview(e) {
    e.preventDefault();
    
    if (!user) {
      alert('Please sign in to post a review');
      return;
    }
    
    if (!body.trim()) {
      setSubmitError('Please write a review before submitting.');
      return;
    }
    
    setSubmitting(true);
    setSubmitError('');
    
    try {
      const token = await user.getIdToken();
      const payload = { 
        movieId: id, 
        movieTitle: movie?.title || 'Unknown Movie',
        rating: Number(rating), 
        body: body.trim(),
        userId: user.uid,
        userEmail: user.email
      };
      
      await createReview(token, payload);
      
      setBody('');
      setRating(5);
      setSubmitError('');
      const reviewsData = await fetchReviewsByMovie(id);
      setReviews(reviewsData);
      
      alert('Review submitted successfully!');
      
    } catch (error) {
      console.error('Error submitting review:', error);
      setSubmitError(`Failed to submit review: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  }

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

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted">Loading movie details...</p>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="alert alert-warning text-center rounded-3 shadow-sm">
        <i className="bi bi-exclamation-triangle display-4 text-warning mb-3"></i>
        <h4>Movie Not Found</h4>
        <p className="mb-3">The movie you're looking for doesn't exist.</p>
        <button 
          className="btn btn-primary rounded-pill px-4"
          onClick={() => navigate('/browse')}
        >
          <i className="bi bi-arrow-left me-2"></i>
          Back to Browse
        </button>
      </div>
    );
  }

  return (
    <div className="movie-detail-page">
      {/* Movie Header */}
      <div className="movie-header bg-gradient-dark text-white mb-4">
        <div className="container">
          <div className="row align-items-center py-5">
            <div className="col-md-3">
              <div className="movie-poster-container">
                <img 
                  src={movie.poster_path ? 
                    `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 
                    'https://via.placeholder.com/300x450/2c3e50/ffffff?text=No+Image'
                  }
                  className="movie-poster img-fluid rounded-3 shadow-lg"
                  alt={movie.title}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x450/2c3e50/ffffff?text=No+Image';
                  }}
                />
              </div>
            </div>
            <div className="col-md-9">
              <div className="movie-info ps-md-4">
                <div className="d-flex align-items-center mb-3">
                  <h1 className="display-5 fw-bold me-3">{movie.title}</h1>
                  <span className="rating-badge bg-warning text-dark px-3 py-2 rounded-pill">
                    <i className="bi bi-star-fill me-1"></i>
                    {movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}
                  </span>
                </div>
                
                <div className="movie-meta d-flex flex-wrap gap-3 mb-4">
                  {movie.release_date && (
                    <span className="badge bg-primary bg-opacity-20 text-primary px-3 py-2">
                      <i className="bi bi-calendar me-2"></i>
                      {new Date(movie.release_date).getFullYear()}
                    </span>
                  )}
                  {movie.runtime && (
                    <span className="badge bg-info bg-opacity-20 text-info px-3 py-2">
                      <i className="bi bi-clock me-2"></i>
                      {movie.runtime} min
                    </span>
                  )}
                  {movie.vote_count && (
                    <span className="badge bg-success bg-opacity-20 text-success px-3 py-2">
                      <i className="bi bi-people me-2"></i>
                      {movie.vote_count} votes
                    </span>
                  )}
                </div>

                {movie.genres && movie.genres.length > 0 && (
                  <div className="genres mb-4">
                    {movie.genres.map((genre, index) => (
                      <span key={index} className="badge bg-light text-dark me-2 mb-2 px-3 py-2">
                        {genre.name}
                      </span>
                    ))}
                  </div>
                )}

                <p className="lead mb-4 opacity-75">{movie.overview}</p>

                <div className="movie-stats row g-3">
                  {movie.budget && movie.budget > 0 && (
                    <div className="col-auto">
                      <div className="stat-card bg-white bg-opacity-10 rounded-3 p-3 text-center">
                        <div className="stat-value fw-bold">${(movie.budget / 1000000).toFixed(0)}M</div>
                        <div className="stat-label small opacity-75">Budget</div>
                      </div>
                    </div>
                  )}
                  {movie.revenue && movie.revenue > 0 && (
                    <div className="col-auto">
                      <div className="stat-card bg-white bg-opacity-10 rounded-3 p-3 text-center">
                        <div className="stat-value fw-bold">${(movie.revenue / 1000000).toFixed(0)}M</div>
                        <div className="stat-label small opacity-75">Revenue</div>
                      </div>
                    </div>
                  )}
                  {movie.status && (
                    <div className="col-auto">
                      <div className="stat-card bg-white bg-opacity-10 rounded-3 p-3 text-center">
                        <div className="stat-value fw-bold">{movie.status}</div>
                        <div className="stat-label small opacity-75">Status</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Review Form */}
        {user ? (
          <div className="review-form-section card border-0 shadow-lg mb-4">
            <div className="card-body p-4">
              <h5 className="card-title fw-bold mb-4">
                <i className="bi bi-pencil-square me-2 text-primary"></i>
                Write Your Review
              </h5>
              
              {submitError && (
                <div className="alert alert-danger rounded-3">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {submitError}
                </div>
              )}
              
              <form onSubmit={submitReview}>
                <div className="row">
                  <div className="col-md-3 mb-3">
                    <label className="form-label fw-semibold">Your Rating</label>
                    <select 
                      className="form-select form-select-lg rounded-pill"
                      value={rating} 
                      onChange={(e) => setRating(e.target.value)}
                      required
                      disabled={submitting}
                    >
                      <option value="5">5 - Masterpiece</option>
                      <option value="4">4 - Excellent</option>
                      <option value="3">3 - Good</option>
                      <option value="2">2 - Average</option>
                      <option value="1">1 - Poor</option>
                    </select>
                  </div>
                  <div className="col-md-9 mb-3">
                    <label className="form-label fw-semibold">Your Review *</label>
                    <textarea 
                      className="form-control rounded-3"
                      value={body} 
                      onChange={(e) => setBody(e.target.value)}
                      rows="4"
                      placeholder="Share your thoughts about this movie... What did you like or dislike? How was the acting, story, and cinematography?"
                      required
                      disabled={submitting}
                      minLength="10"
                    />
                    <div className="form-text">
                      <i className="bi bi-info-circle me-1"></i>
                      Minimum 10 characters required. Be detailed about your movie experience!
                    </div>
                  </div>
                </div>
                <button 
                  className="btn btn-primary btn-lg rounded-pill px-4"
                  type="submit"
                  disabled={submitting || !body.trim() || body.trim().length < 10}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Submitting Review...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send me-2"></i>
                      Submit Review
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="alert alert-info rounded-3 shadow-sm">
            <div className="d-flex align-items-center">
              <i className="bi bi-info-circle display-6 text-info me-3"></i>
              <div>
                <h6 className="alert-heading mb-1">Want to share your cinematic experience?</h6>
                <p className="mb-0">Please sign in to write a review and join our community of movie enthusiasts.</p>
              </div>
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="reviews-section card border-0 shadow-lg">
          <div className="card-body p-4">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h4 className="card-title fw-bold mb-0">
                <i className="bi bi-chat-text me-2 text-primary"></i>
                User Reviews
              </h4>
              <span className="badge bg-primary rounded-pill px-3 py-2">
                {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
              </span>
            </div>
            
            {reviews.length === 0 && (
              <div className="text-center py-5">
                <i className="bi bi-chat-text display-1 text-muted mb-3"></i>
                <h5 className="text-muted">No reviews yet</h5>
                <p className="text-muted">Be the first to share your thoughts about this movie!</p>
              </div>
            )}
            
            {reviews.map(review => (
              <div className="review-card card border-0 bg-light mb-3" key={review.id}>
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="d-flex align-items-center">
                      <span className="rating-badge bg-warning text-dark px-3 py-2 rounded-pill me-3">
                        {review.rating} ★
                      </span>
                      <div>
                        <strong className="me-2">{review.userEmail || `User ${review.userId?.substring(0, 8)}`}</strong>
                        {user && user.uid === review.userId && (
                          <span className="badge bg-info">Your Review</span>
                        )}
                      </div>
                    </div>
                    <small className="text-muted">
                      <i className="bi bi-clock me-1"></i>
                      {formatDate(review.createdAt)}
                    </small>
                  </div>
                  <p className="card-text mb-0">{review.body}</p>
                  {user && user.uid === review.userId && (
                    <div className="mt-3 pt-3 border-top">
                      <a 
                        href={`/edit-review/${review.id}`}
                        className="btn btn-outline-primary btn-sm me-2 rounded-pill"
                      >
                        <i className="bi bi-pencil me-1"></i>Edit
                      </a>
                      <a 
                        href="/profile" 
                        className="btn btn-outline-secondary btn-sm rounded-pill"
                      >
                        <i className="bi bi-person me-1"></i>Manage
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .bg-gradient-dark {
          background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
        }
        .movie-poster {
          box-shadow: 0 20px 40px rgba(0,0,0,0.3);
        }
        .rating-badge {
          font-weight: 600;
        }
        .stat-card {
          min-width: 100px;
          backdrop-filter: blur(10px);
        }
        .review-card {
          transition: transform 0.3s ease;
        }
        .review-card:hover {
          transform: translateY(-2px);
        }
        .movie-header {
          border-radius: 0 0 20px 20px;
        }
      `}</style>
    </div>
  );
}