import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { searchMovies, getMovieGenres, getMoviesByGenre, getPopularMovies } from '../services/api';

export default function Browse() {
  const [searchQuery, setSearchQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('');

  // Fixed useCallback without dependencies that cause infinite loops
  const doSearch = useCallback(async (query = '', page = 1, genre = '') => {
    setLoading(true);
    setError('');
    setHasSearched(true);
    
    try {
      let data;
      console.log('Searching with:', { query, page, genre });
      
      if (genre) {
        data = await getMoviesByGenre(genre, page);
      } else if (query.trim()) {
        data = await searchMovies(query, page);
      } else {
        // If no search query and no genre, show popular movies
        data = await getPopularMovies(page);
      }
      
      console.log('Search results:', data);
      setMovies(data.movies || []);
      setTotalPages(data.total_pages || 1);
      setCurrentPage(page);
      
      if (!data.movies || data.movies.length === 0) {
        if (query.trim()) {
          setError(`No movies found for "${query}". Try a different search.`);
        } else if (genre) {
          const genreName = genres.find(g => g.id === parseInt(genre))?.name || 'selected genre';
          setError(`No movies found in ${genreName}. Try a different genre.`);
        } else {
          setError('No movies found. Please try again.');
        }
      } else {
        setError('');
      }
    } catch (err) {
      console.error('Search error:', err);
      setError('Failed to search movies. Please try again.');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependencies to prevent infinite loops

  useEffect(() => {
    const loadGenres = async () => {
      try {
        const genreData = await getMovieGenres();
        setGenres(genreData);
      } catch (error) {
        console.error('Error loading genres:', error);
      }
    };
    
    loadGenres();
    // Load popular movies on initial render
    doSearch('', 1);
  }, [doSearch]);

  const popularSearches = [
    { query: 'action', label: 'Action', icon: 'bi-lightning' },
    { query: 'comedy', label: 'Comedy', icon: 'bi-emoji-laughing' },
    { query: 'drama', label: 'Drama', icon: 'bi-heart' },
    { query: 'sci-fi', label: 'Sci-Fi', icon: 'bi-rocket' },
    { query: 'horror', label: 'Horror', icon: 'bi-moon' },
    { query: 'romance', label: 'Romance', icon: 'bi-balloon-heart' }
  ];

  const handlePopularSearch = (query) => {
    setSearchQuery(query);
    setSelectedGenre('');
    doSearch(query, 1);
  };

  const handleGenreSelect = (genreId) => {
    setSelectedGenre(genreId);
    setSearchQuery('');
    doSearch('', 1, genreId);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSelectedGenre('');
    doSearch(searchQuery, 1);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSelectedGenre('');
    doSearch('', 1);
  };

  const loadMore = () => {
    if (currentPage < totalPages) {
      doSearch(searchQuery, currentPage + 1, selectedGenre);
    }
  };

  return (
    <div className="browse-page">
      {/* Header Section */}
      <div className="header-section bg-gradient-primary text-white py-4 mb-4">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h1 className="display-6 fw-bold mb-2">Discover Movies</h1>
              <p className="lead mb-0 opacity-75">
                Explore thousands of movies across all genres and eras
              </p>
            </div>
            <div className="col-md-4 text-end">
              <div className="stat-badge bg-white bg-opacity-20 rounded-pill px-3 py-2 d-inline-block">
                <i className="bi bi-camera-reels me-2"></i>
                {movies.length} {movies.length === 1 ? 'Movie' : 'Movies'} Found
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Search Section */}
        <div className="search-section card border-0 shadow-lg mb-4">
          <div className="card-body p-4">
            <form onSubmit={handleSearchSubmit}>
              <div className="row g-3 align-items-end">
                <div className="col-md-8">
                  <label className="form-label fw-semibold text-primary">Search Movies</label>
                  <div className="input-group input-group-lg">
                    <span className="input-group-text bg-light border-0">
                      <i className="bi bi-search text-muted"></i>
                    </span>
                    <input 
                      type="text" 
                      className="form-control border-0 bg-light"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by movie title, genre, or keyword..."
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="btn btn-outline-secondary border-0"
                        onClick={handleClearSearch}
                      >
                        <i className="bi bi-x"></i>
                      </button>
                    )}
                  </div>
                </div>
                <div className="col-md-4">
                  <button 
                    type="submit" 
                    className="btn btn-primary btn-lg w-100 rounded-pill me-2"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Searching...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-search me-2"></i>
                        Search Movies
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>

            {/* Quick Filters */}
            <div className="row mt-4">
              <div className="col-md-6">
                <div className="quick-searches">
                  <small className="text-muted fw-semibold">Popular Searches:</small>
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {popularSearches.map((search, index) => (
                      <button
                        key={index}
                        type="button"
                        className="btn btn-outline-primary btn-sm rounded-pill"
                        onClick={() => handlePopularSearch(search.query)}
                        disabled={loading}
                      >
                        <i className={`${search.icon} me-1`}></i>
                        {search.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="genre-filters">
                  <small className="text-muted fw-semibold">Browse by Genre:</small>
                  <div className="d-flex gap-2 mt-2">
                    <select 
                      className="form-select form-select-sm"
                      value={selectedGenre}
                      onChange={(e) => handleGenreSelect(e.target.value)}
                      disabled={loading}
                    >
                      <option value="">All Genres</option>
                      {genres.map(genre => (
                        <option key={genre.id} value={genre.id}>
                          {genre.name}
                        </option>
                      ))}
                    </select>
                    {selectedGenre && (
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={handleClearSearch}
                      >
                        <i className="bi bi-x"></i>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="alert alert-warning alert-dismissible fade show rounded-3 shadow-sm" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {error}
            <button type="button" className="btn-close" onClick={() => setError('')}></button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted">
              {searchQuery ? `Searching for "${searchQuery}"...` : 
               selectedGenre ? `Loading ${genres.find(g => g.id === parseInt(selectedGenre))?.name} movies...` : 
               'Loading popular movies...'}
            </p>
          </div>
        )}

        {/* Results Grid */}
        {!loading && hasSearched && movies.length > 0 && (
          <div className="results-section">
            <div className="row">
              <div className="col-12 mb-4">
                <div className="d-flex justify-content-between align-items-center">
                  <h4 className="fw-bold text-dark">
                    {searchQuery ? `Results for "${searchQuery}"` : 
                     selectedGenre ? `${genres.find(g => g.id === parseInt(selectedGenre))?.name} Movies` : 
                     'Popular Movies'}
                  </h4>
                  <span className="badge bg-primary rounded-pill px-3 py-2">
                    {movies.length} {movies.length === 1 ? 'Movie' : 'Movies'}
                  </span>
                </div>
              </div>

              {movies.map(movie => (
                <div className="col-xl-3 col-lg-4 col-md-6 mb-4" key={movie.id}>
                  <div className="movie-card card border-0 shadow-sm h-100 hover-lift">
                    <div className="position-relative">
                      <img 
                        src={movie.poster_path ? 
                          `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 
                          'https://via.placeholder.com/300x450/2c3e50/ffffff?text=No+Image'
                        }
                        className="card-img-top movie-poster" 
                        alt={movie.title}
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/300x450/2c3e50/ffffff?text=No+Image';
                        }}
                      />
                      <div className="position-absolute top-0 end-0 m-2">
                        <span className="rating-badge bg-warning text-dark px-2 py-1 rounded-pill">
                          <i className="bi bi-star-fill me-1"></i>
                          {movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}
                        </span>
                      </div>
                      <div className="position-absolute bottom-0 start-0 end-0 p-3 gradient-overlay">
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="badge bg-dark bg-opacity-75 text-white">
                            {movie.release_date ? new Date(movie.release_date).getFullYear() : 'TBA'}
                          </span>
                          {movie.genre_ids && movie.genre_ids.length > 0 && genres.length > 0 && (
                            <span className="badge bg-primary bg-opacity-75 text-white">
                              {genres.find(g => g.id === movie.genre_ids[0])?.name || 'Movie'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="card-body d-flex flex-column">
                      <h6 className="card-title fw-semibold mb-2 line-clamp-2">{movie.title}</h6>
                      
                      <p className="card-text text-muted small flex-grow-1 line-clamp-3">
                        {movie.overview ? 
                          (movie.overview.length > 120 ? 
                            movie.overview.substring(0, 120) + '...' : 
                            movie.overview
                          ) : 
                          'No description available.'
                        }
                      </p>
                      
                      <div className="mt-auto pt-3">
                        <Link 
                          to={`/movie/${movie.id}`} 
                          state={{ movie }}
                          className="btn btn-primary btn-sm w-100 rounded-pill"
                        >
                          <i className="bi bi-eye me-1"></i>
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Load More Button */}
        {!loading && movies.length > 0 && currentPage < totalPages && (
          <div className="text-center mt-4">
            <button 
              className="btn btn-outline-primary btn-lg rounded-pill px-4"
              onClick={loadMore}
              disabled={loading}
            >
              <i className="bi bi-arrow-down me-2"></i>
              Load More Movies
            </button>
          </div>
        )}

        {/* No Results State */}
        {!loading && hasSearched && movies.length === 0 && !error && (
          <div className="text-center py-5">
            <div className="empty-state">
              <i className="bi bi-film display-1 text-muted mb-3"></i>
              <h4 className="text-muted">No movies found</h4>
              <p className="text-muted mb-4">
                Try adjusting your search terms or browse popular genres.
              </p>
              <div className="d-flex flex-wrap justify-content-center gap-3">
                <button 
                  className="btn btn-primary rounded-pill px-4"
                  onClick={handleClearSearch}
                >
                  <i className="bi bi-arrow-clockwise me-2"></i>
                  Show Popular Movies
                </button>
                <Link to="/all-reviews" className="btn btn-outline-primary rounded-pill px-4">
                  <i className="bi bi-chat-text me-2"></i>
                  Browse Reviews
                </Link>
              </div>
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
        .movie-poster {
          height: 300px;
          object-fit: cover;
          border-radius: 8px 8px 0 0;
        }
        .gradient-overlay {
          background: linear-gradient(transparent, rgba(0,0,0,0.8));
          border-radius: 0 0 8px 8px;
        }
        .rating-badge {
          font-size: 0.75rem;
          font-weight: 600;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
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
      `}</style>
    </div>
  );
}