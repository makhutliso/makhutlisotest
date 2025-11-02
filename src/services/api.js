const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:4000';
const TMDB_API_KEY = process.env.REACT_APP_TMDB_API_KEY || 'your-tmdb-api-key-here';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

// Get all reviews (for reading others' reviews)
export async function fetchAllReviews() {
  try {
    console.log('📚 Fetching all reviews');
    
    const response = await fetch(`${API_BASE}/api/reviews`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log(`✅ Found ${data.length} total reviews`);
    return data;
  } catch (error) {
    console.error('Error fetching all reviews:', error);
    throw new Error(`Failed to fetch reviews: ${error.message}`);
  }
}

// Get single review by ID
export async function fetchReviewById(reviewId) {
  try {
    console.log('📄 Fetching review:', reviewId);
    
    const response = await fetch(`${API_BASE}/api/reviews/single/${reviewId}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Found review:', data.id);
    return data;
  } catch (error) {
    console.error('Error fetching review:', error);
    throw new Error(`Failed to fetch review: ${error.message}`);
  }
}

// Update review
export async function updateReview(token, reviewId, updateData) {
  try {
    console.log('✏️ Updating review:', reviewId);
    console.log('Update data:', updateData);
    
    const response = await fetch(`${API_BASE}/api/reviews/${reviewId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Review updated successfully:', result);
    return result;
  } catch (error) {
    console.error('Error updating review:', error);
    throw new Error(`Failed to update review: ${error.message}`);
  }
}

// Get user reviews
export async function fetchUserReviews(userId) {
  try {
    const response = await fetch(`${API_BASE}/api/reviews/user/${userId}`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching user reviews:', error);
    return [];
  }
}

// Get movie reviews
export async function fetchReviewsByMovie(movieId) {
  try {
    const response = await fetch(`${API_BASE}/api/reviews/movie/${movieId}`);
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return [];
  }
}

// Create review
export async function createReview(token, reviewData) {
  try {
    const response = await fetch(`${API_BASE}/api/reviews`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify(reviewData)
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Create review error:', error);
    throw new Error(`Failed to create review: ${error.message}`);
  }
}

// Delete review
export async function deleteReview(token, id) {
  try {
    const response = await fetch(`${API_BASE}/api/reviews/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Delete review error:', error);
    throw new Error(`Failed to delete review: ${error.message}`);
  }
}

// Search movies (TMDB API or mock data)
export async function searchMovies(query = '', page = 1) {
  try {
    if (TMDB_API_KEY && TMDB_API_KEY !== 'your-tmdb-api-key-here') {
      const url = query 
        ? `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&page=${page}&include_adult=false`
        : `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=${page}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }
      
      const data = await response.json();
      return {
        movies: data.results || [],
        total_pages: data.total_pages,
        total_results: data.total_results
      };
    } else {
      // Mock data fallback
      return getMockMovies(query, page);
    }
  } catch (error) {
    console.error('TMDB API failed, using mock data:', error);
    return getMockMovies(query, page);
  }
}

export async function getMovieDetails(movieId) {
  try {
    if (TMDB_API_KEY && TMDB_API_KEY !== 'your-tmdb-api-key-here') {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&append_to_response=credits`
      );
      
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }
      
      return await response.json();
    } else {
      return MOCK_MOVIES.find(movie => movie.id === parseInt(movieId)) || null;
    }
  } catch (error) {
    console.error('Failed to fetch movie details:', error);
    return MOCK_MOVIES.find(movie => movie.id === parseInt(movieId)) || null;
  }
}

// Enhanced mock movie data
const MOCK_MOVIES = [
  {
    id: 1,
    title: "The Matrix",
    poster_path: "/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
    backdrop_path: "/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg",
    overview: "A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.",
    release_date: "1999-03-31",
    vote_average: 8.7,
    vote_count: 21543,
    genre_ids: [28, 878],
    genres: [{ id: 28, name: "Action" }, { id: 878, name: "Science Fiction" }],
    runtime: 136,
    budget: 63000000,
    revenue: 463517383,
    status: "Released"
  },
  {
    id: 2,
    title: "Inception",
    poster_path: "/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    backdrop_path: "/s2bT29y0ngXxxu2IA8AOzzXTRhd.jpg",
    overview: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
    release_date: "2010-07-16",
    vote_average: 8.8,
    vote_count: 34567,
    genre_ids: [28, 878, 9648],
    genres: [{ id: 28, name: "Action" }, { id: 878, name: "Science Fiction" }, { id: 9648, name: "Mystery" }],
    runtime: 148,
    budget: 160000000,
    revenue: 836836967,
    status: "Released"
  },
  {
    id: 3,
    title: "The Shawshank Redemption",
    poster_path: "/hBcY0fEy9bnZXozzZuLQVk1eP4s.jpg",
    backdrop_path: "/iNh3BivHyg5sQRPP1KOkzguEX0H.jpg",
    overview: "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
    release_date: "1994-09-23",
    vote_average: 9.3,
    vote_count: 27890,
    genre_ids: [18, 80],
    genres: [{ id: 18, name: "Drama" }, { id: 80, name: "Crime" }],
    runtime: 142,
    budget: 25000000,
    revenue: 58300000,
    status: "Released"
  },
  {
    id: 4,
    title: "Pulp Fiction",
    poster_path: "/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
    backdrop_path: "/4cDFJr4HnXN5AdPw4AKrmLlMWdO.jpg",
    overview: "The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.",
    release_date: "1994-10-14",
    vote_average: 8.9,
    vote_count: 26789,
    genre_ids: [80, 53],
    genres: [{ id: 80, name: "Crime" }, { id: 53, name: "Thriller" }],
    runtime: 154,
    budget: 8000000,
    revenue: 214179088,
    status: "Released"
  },
  {
    id: 5,
    title: "The Dark Knight",
    poster_path: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    backdrop_path: "/hqkIcbrOHL86UncnHIsHVcVmzue.jpg",
    overview: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    release_date: "2008-07-18",
    vote_average: 9.0,
    vote_count: 31234,
    genre_ids: [28, 80, 18, 53],
    genres: [{ id: 28, name: "Action" }, { id: 80, name: "Crime" }, { id: 18, name: "Drama" }, { id: 53, name: "Thriller" }],
    runtime: 152,
    budget: 185000000,
    revenue: 1004558444,
    status: "Released"
  },
  {
    id: 6,
    title: "Forrest Gump",
    poster_path: "/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg",
    backdrop_path: "/7c9UVPPiTPlt871BuHlLdjYgcvR.jpg",
    overview: "The presidencies of Kennedy and Johnson, the Vietnam War, the Watergate scandal and other historical events unfold from the perspective of an Alabama man with an IQ of 75.",
    release_date: "1994-07-06",
    vote_average: 8.8,
    vote_count: 25678,
    genre_ids: [35, 18, 10749],
    genres: [{ id: 35, name: "Comedy" }, { id: 18, name: "Drama" }, { id: 10749, name: "Romance" }],
    runtime: 142,
    budget: 55000000,
    revenue: 677387716,
    status: "Released"
  },
  {
    id: 7,
    title: "The Godfather",
    poster_path: "/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
    backdrop_path: "/tmU7GeKVybMWFButWEGl2M4GeiP.jpg",
    overview: "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.",
    release_date: "1972-03-14",
    vote_average: 9.2,
    vote_count: 18965,
    genre_ids: [18, 80],
    genres: [{ id: 18, name: "Drama" }, { id: 80, name: "Crime" }],
    runtime: 175,
    budget: 6000000,
    revenue: 245066411,
    status: "Released"
  },
  {
    id: 8,
    title: "Interstellar",
    poster_path: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    backdrop_path: "/pZvZjxPFfWWIwtPQodsNygQ6u5Z.jpg",
    overview: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    release_date: "2014-11-07",
    vote_average: 8.6,
    vote_count: 33456,
    genre_ids: [12, 18, 878],
    genres: [{ id: 12, name: "Adventure" }, { id: 18, name: "Drama" }, { id: 878, name: "Science Fiction" }],
    runtime: 169,
    budget: 165000000,
    revenue: 677471339,
    status: "Released"
  },
  {
    id: 9,
    title: "The Lord of the Rings: The Fellowship of the Ring",
    poster_path: "/6oom5QYQ2yQTMJIbnvbkBL9sHo.jpg",
    backdrop_path: "/pIUvQ9Ed35wlWhY2oU6OmwEsmzG.jpg",
    overview: "A meek Hobbit from the Shire and eight companions set out on a journey to destroy the powerful One Ring and save Middle-earth from the Dark Lord Sauron.",
    release_date: "2001-12-19",
    vote_average: 8.8,
    vote_count: 29876,
    genre_ids: [12, 14, 28],
    genres: [{ id: 12, name: "Adventure" }, { id: 14, name: "Fantasy" }, { id: 28, name: "Action" }],
    runtime: 178,
    budget: 93000000,
    revenue: 887800000,
    status: "Released"
  },
  {
    id: 10,
    title: "Fight Club",
    poster_path: "/bptfVGEQuv6vDTIMVCHjJ9Dz8PX.jpg",
    backdrop_path: "/87hTDiay2N2qWyX4Ds7ybXi9h8I.jpg",
    overview: "An insomniac office worker and a devil-may-care soapmaker form an underground fight club that evolves into something much, much more.",
    release_date: "1999-10-15",
    vote_average: 8.8,
    vote_count: 28765,
    genre_ids: [18],
    genres: [{ id: 18, name: "Drama" }],
    runtime: 139,
    budget: 63000000,
    revenue: 100900000,
    status: "Released"
  },
  {
    id: 11,
    title: "The Avengers",
    poster_path: "/RYMX2wcKCBAr24UyPD7xwmjaTn.jpg",
    backdrop_path: "/hbn46fQaRmlpBuUrEiFqv0GDL6Y.jpg",
    overview: "Earth's mightiest heroes must come together and learn to fight as a team if they are going to stop the mischievous Loki and his alien army from enslaving humanity.",
    release_date: "2012-05-04",
    vote_average: 8.0,
    vote_count: 29876,
    genre_ids: [28, 12, 878],
    genres: [{ id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 878, name: "Science Fiction" }],
    runtime: 143,
    budget: 220000000,
    revenue: 1519557910,
    status: "Released"
  },
  {
    id: 12,
    title: "Parasite",
    poster_path: "/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    backdrop_path: "/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg",
    overview: "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
    release_date: "2019-11-08",
    vote_average: 8.5,
    vote_count: 18765,
    genre_ids: [35, 18, 53],
    genres: [{ id: 35, name: "Comedy" }, { id: 18, name: "Drama" }, { id: 53, name: "Thriller" }],
    runtime: 132,
    budget: 11400000,
    revenue: 258800000,
    status: "Released"
  },
  {
    id: 13,
    title: "Spirited Away",
    poster_path: "/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg",
    backdrop_path: "/AbgEQO2mneCSOc8CSnOMa8pBS8I.jpg",
    overview: "During her family's move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits, and where humans are changed into beasts.",
    release_date: "2001-07-20",
    vote_average: 8.6,
    vote_count: 15432,
    genre_ids: [14, 12, 16],
    genres: [{ id: 14, name: "Fantasy" }, { id: 12, name: "Adventure" }, { id: 16, name: "Animation" }],
    runtime: 125,
    budget: 19000000,
    revenue: 355467076,
    status: "Released"
  },
  {
    id: 14,
    title: "The Silence of the Lambs",
    poster_path: "/rplLJ2hPcOQmkFhTqUte0MkEaO2.jpg",
    backdrop_path: "/mfwq2nMBzArzQ7Y9RKE8SKeeTkg.jpg",
    overview: "A young F.B.I. cadet must receive the help of an incarcerated and manipulative cannibal killer to help catch another serial killer.",
    release_date: "1991-02-14",
    vote_average: 8.3,
    vote_count: 15678,
    genre_ids: [80, 18, 53],
    genres: [{ id: 80, name: "Crime" }, { id: 18, name: "Drama" }, { id: 53, name: "Thriller" }],
    runtime: 118,
    budget: 19000000,
    revenue: 272700000,
    status: "Released"
  },
  {
    id: 15,
    title: "La La Land",
    poster_path: "/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    backdrop_path: "/6sbzyYgLI0x0KKE8V7kGhrBI7Ee.jpg",
    overview: "While navigating their careers in Los Angeles, a pianist and an actress fall in love while attempting to reconcile their aspirations for the future.",
    release_date: "2016-12-25",
    vote_average: 8.0,
    vote_count: 13456,
    genre_ids: [35, 18, 10749, 10402],
    genres: [{ id: 35, name: "Comedy" }, { id: 18, name: "Drama" }, { id: 10749, name: "Romance" }, { id: 10402, name: "Music" }],
    runtime: 128,
    budget: 30000000,
    revenue: 448500000,
    status: "Released"
  },
  {
    id: 16,
    title: "The Social Network",
    poster_path: "/n0ybibhJtQ5icDqTp8eRytcIHJx.jpg",
    backdrop_path: "/7GiKQ5Ly7R7WbbVDUm4C0hq5L6J.jpg",
    overview: "As Harvard student Mark Zuckerberg creates the social networking site that would become known as Facebook, he is sued by the twins who claimed he stole their idea, and by the co-founder who was later squeezed out of the business.",
    release_date: "2010-10-01",
    vote_average: 7.8,
    vote_count: 12345,
    genre_ids: [18],
    genres: [{ id: 18, name: "Drama" }],
    runtime: 120,
    budget: 40000000,
    revenue: 224900000,
    status: "Released"
  },
  {
    id: 17,
    title: "Whiplash",
    poster_path: "/7fn624j5lj3xTme2SgiLCeuedmO.jpg",
    backdrop_path: "/6ffAA1ZIg7xj0Z6N9V5k1Y5KZgO.jpg",
    overview: "A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an instructor who will stop at nothing to realize a student's potential.",
    release_date: "2014-10-15",
    vote_average: 8.5,
    vote_count: 11234,
    genre_ids: [18],
    genres: [{ id: 18, name: "Drama" }],
    runtime: 106,
    budget: 3300000,
    revenue: 49000000,
    status: "Released"
  },
  {
    id: 18,
    title: "Get Out",
    poster_path: "/tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg",
    backdrop_path: "/mVr0Uiqylt4qxyVHdTtCzHy33QX.jpg",
    overview: "A young African-American visits his white girlfriend's parents for the weekend, where his simmering uneasiness about their reception of him eventually reaches a boiling point.",
    release_date: "2017-02-24",
    vote_average: 7.7,
    vote_count: 14567,
    genre_ids: [9648, 53, 27],
    genres: [{ id: 9648, name: "Mystery" }, { id: 53, name: "Thriller" }, { id: 27, name: "Horror" }],
    runtime: 104,
    budget: 4500000,
    revenue: 255400000,
    status: "Released"
  },
  {
    id: 19,
    title: "Mad Max: Fury Road",
    poster_path: "/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg",
    backdrop_path: "/pho2fdiCMHqu4p5k3ARWxydoJ7l.jpg",
    overview: "In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler in search for her homeland with the aid of a group of female prisoners, a psychotic worshiper, and a drifter named Max.",
    release_date: "2015-05-15",
    vote_average: 7.9,
    vote_count: 23456,
    genre_ids: [28, 12, 878],
    genres: [{ id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 878, name: "Science Fiction" }],
    runtime: 120,
    budget: 150000000,
    revenue: 378900000,
    status: "Released"
  },
  {
    id: 20,
    title: "The Grand Budapest Hotel",
    poster_path: "/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg",
    backdrop_path: "/xHDynIimfsZl0DOuPS1kYu2F3hV.jpg",
    overview: "The adventures of Gustave H, a legendary concierge at a famous hotel from the fictional Republic of Zubrowka between the first and second World Wars, and Zero Moustafa, the lobby boy who becomes his most trusted friend.",
    release_date: "2014-03-28",
    vote_average: 8.1,
    vote_count: 16789,
    genre_ids: [35, 18, 14],
    genres: [{ id: 35, name: "Comedy" }, { id: 18, name: "Drama" }, { id: 14, name: "Fantasy" }],
    runtime: 99,
    budget: 25000000,
    revenue: 172900000,
    status: "Released"
  }
];

function getMockMovies(query = '', page = 1) {
  const searchQuery = query.toLowerCase();
  const filteredMovies = searchQuery 
    ? MOCK_MOVIES.filter(movie => 
        movie.title.toLowerCase().includes(searchQuery) ||
        movie.overview.toLowerCase().includes(searchQuery) ||
        (movie.genres && movie.genres.some(genre => genre.name.toLowerCase().includes(searchQuery)))
      )
    : MOCK_MOVIES;

  // Simulate pagination
  const moviesPerPage = 20;
  const startIndex = (page - 1) * moviesPerPage;
  const paginatedMovies = filteredMovies.slice(startIndex, startIndex + moviesPerPage);

  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        movies: paginatedMovies,
        total_pages: Math.ceil(filteredMovies.length / moviesPerPage),
        total_results: filteredMovies.length
      });
    }, 500);
  });
}

// Helper function to get movie poster URL
export function getMoviePosterUrl(posterPath, size = 'w500') {
  if (!posterPath) return 'https://via.placeholder.com/300x450/333333/FFFFFF?text=No+Image';
  return `https://image.tmdb.org/t/p/${size}${posterPath}`;
}

// Helper function to get movie backdrop URL
export function getMovieBackdropUrl(backdropPath, size = 'w1280') {
  if (!backdropPath) return 'https://via.placeholder.com/1280x720/333333/FFFFFF?text=No+Image';
  return `https://image.tmdb.org/t/p/${size}${backdropPath}`;
}

// Get popular movies
export async function getPopularMovies(page = 1) {
  try {
    if (TMDB_API_KEY && TMDB_API_KEY !== 'your-tmdb-api-key-here') {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=${page}`
      );
      
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }
      
      const data = await response.json();
      return {
        movies: data.results || [],
        total_pages: data.total_pages,
        total_results: data.total_results
      };
    } else {
      // Use mock data
      return getMockMovies('', page);
    }
  } catch (error) {
    console.error('Error fetching popular movies:', error);
    return getMockMovies('', page);
  }
}
// Get movies by genre
export async function getMoviesByGenre(genreId, page = 1) {
  try {
    if (TMDB_API_KEY && TMDB_API_KEY !== 'your-tmdb-api-key-here') {
      const response = await fetch(
        `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&with_genres=${genreId}&page=${page}`
      );
      
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }
      
      const data = await response.json();
      return {
        movies: data.results || [],
        total_pages: data.total_pages,
        total_results: data.total_results
      };
    } else {
      // Filter mock data by genre
      const filteredMovies = MOCK_MOVIES.filter(movie => 
        movie.genre_ids && movie.genre_ids.includes(genreId)
      );
      
      const moviesPerPage = 20;
      const startIndex = (page - 1) * moviesPerPage;
      const paginatedMovies = filteredMovies.slice(startIndex, startIndex + moviesPerPage);

      return {
        movies: paginatedMovies,
        total_pages: Math.ceil(filteredMovies.length / moviesPerPage),
        total_results: filteredMovies.length
      };
    }
  } catch (error) {
    console.error('Error fetching movies by genre:', error);
    return { movies: [], total_pages: 0, total_results: 0 };
  }
}

// Get movie genres
export async function getMovieGenres() {
  try {
    if (TMDB_API_KEY && TMDB_API_KEY !== 'your-tmdb-api-key-here') {
      const response = await fetch(
        `${TMDB_BASE_URL}/genre/movie/list?api_key=${TMDB_API_KEY}`
      );
      
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }
      
      const data = await response.json();
      return data.genres || [];
    } else {
      // Return common genres from mock data
      return [
        { id: 28, name: "Action" },
        { id: 12, name: "Adventure" },
        { id: 16, name: "Animation" },
        { id: 35, name: "Comedy" },
        { id: 80, name: "Crime" },
        { id: 18, name: "Drama" },
        { id: 14, name: "Fantasy" },
        { id: 27, name: "Horror" },
        { id: 10402, name: "Music" },
        { id: 9648, name: "Mystery" },
        { id: 10749, name: "Romance" },
        { id: 878, name: "Science Fiction" },
        { id: 53, name: "Thriller" }
      ];
    }
  } catch (error) {
    console.error('Error fetching movie genres:', error);
    return [];
  }
}

// Get trending movies
export async function getTrendingMovies(timeWindow = 'week', page = 1) {
  try {
    if (TMDB_API_KEY && TMDB_API_KEY !== 'your-tmdb-api-key-here') {
      const response = await fetch(
        `${TMDB_BASE_URL}/trending/movie/${timeWindow}?api_key=${TMDB_API_KEY}&page=${page}`
      );
      
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }
      
      const data = await response.json();
      return {
        movies: data.results || [],
        total_pages: data.total_pages,
        total_results: data.total_results
      };
    } else {
      // Return popular movies as trending for mock data
      return getPopularMovies(page);
    }
  } catch (error) {
    console.error('Error fetching trending movies:', error);
    return { movies: [], total_pages: 0, total_results: 0 };
  }
}

// Get upcoming movies
export async function getUpcomingMovies(page = 1) {
  try {
    if (TMDB_API_KEY && TMDB_API_KEY !== 'your-tmdb-api-key-here') {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/upcoming?api_key=${TMDB_API_KEY}&page=${page}`
      );
      
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }
      
      const data = await response.json();
      return {
        movies: data.results || [],
        total_pages: data.total_pages,
        total_results: data.total_results
      };
    } else {
      // Return some movies as upcoming for mock data
      const upcomingMovies = MOCK_MOVIES.slice(0, 10).map(movie => ({
        ...movie,
        release_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0]
      }));
      
      const moviesPerPage = 20;
      const startIndex = (page - 1) * moviesPerPage;
      const paginatedMovies = upcomingMovies.slice(startIndex, startIndex + moviesPerPage);

      return {
        movies: paginatedMovies,
        total_pages: Math.ceil(upcomingMovies.length / moviesPerPage),
        total_results: upcomingMovies.length
      };
    }
  } catch (error) {
    console.error('Error fetching upcoming movies:', error);
    return { movies: [], total_pages: 0, total_results: 0 };
  }
}

// Get top rated movies
export async function getTopRatedMovies(page = 1) {
  try {
    if (TMDB_API_KEY && TMDB_API_KEY !== 'your-tmdb-api-key-here') {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/top_rated?api_key=${TMDB_API_KEY}&page=${page}`
      );
      
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }
      
      const data = await response.json();
      return {
        movies: data.results || [],
        total_pages: data.total_pages,
        total_results: data.total_results
      };
    } else {
      // Return sorted by rating for mock data
      const topRatedMovies = [...MOCK_MOVIES].sort((a, b) => b.vote_average - a.vote_average);
      
      const moviesPerPage = 20;
      const startIndex = (page - 1) * moviesPerPage;
      const paginatedMovies = topRatedMovies.slice(startIndex, startIndex + moviesPerPage);

      return {
        movies: paginatedMovies,
        total_pages: Math.ceil(topRatedMovies.length / moviesPerPage),
        total_results: topRatedMovies.length
      };
    }
  } catch (error) {
    console.error('Error fetching top rated movies:', error);
    return { movies: [], total_pages: 0, total_results: 0 };
  }
}

// Get similar movies
export async function getSimilarMovies(movieId, page = 1) {
  try {
    if (TMDB_API_KEY && TMDB_API_KEY !== 'your-tmdb-api-key-here') {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/${movieId}/similar?api_key=${TMDB_API_KEY}&page=${page}`
      );
      
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }
      
      const data = await response.json();
      return {
        movies: data.results || [],
        total_pages: data.total_pages,
        total_results: data.total_results
      };
    } else {
      // Return some random movies as similar for mock data
      const currentMovie = MOCK_MOVIES.find(m => m.id === parseInt(movieId));
      if (!currentMovie) return { movies: [], total_pages: 0, total_results: 0 };
      
      const similarMovies = MOCK_MOVIES
        .filter(m => m.id !== parseInt(movieId) && 
          m.genre_ids.some(genreId => currentMovie.genre_ids.includes(genreId)))
        .slice(0, 10);
      
      const moviesPerPage = 20;
      const startIndex = (page - 1) * moviesPerPage;
      const paginatedMovies = similarMovies.slice(startIndex, startIndex + moviesPerPage);

      return {
        movies: paginatedMovies,
        total_pages: Math.ceil(similarMovies.length / moviesPerPage),
        total_results: similarMovies.length
      };
    }
  } catch (error) {
    console.error('Error fetching similar movies:', error);
    return { movies: [], total_pages: 0, total_results: 0 };
  }
}

// Get movie credits (cast and crew)
export async function getMovieCredits(movieId) {
  try {
    if (TMDB_API_KEY && TMDB_API_KEY !== 'your-tmdb-api-key-here') {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/${movieId}/credits?api_key=${TMDB_API_KEY}`
      );
      
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }
      
      return await response.json();
    } else {
      // Return mock credits data
      return {
        id: parseInt(movieId),
        cast: [
          { id: 1, name: 'Mock Actor 1', character: 'Main Character', profile_path: null },
          { id: 2, name: 'Mock Actor 2', character: 'Supporting Role', profile_path: null }
        ],
        crew: [
          { id: 3, name: 'Mock Director', job: 'Director', profile_path: null }
        ]
      };
    }
  } catch (error) {
    console.error('Error fetching movie credits:', error);
    return { cast: [], crew: [] };
  }
}

// Get movie videos (trailers, teasers, etc.)
export async function getMovieVideos(movieId) {
  try {
    if (TMDB_API_KEY && TMDB_API_KEY !== 'your-tmdb-api-key-here') {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/${movieId}/videos?api_key=${TMDB_API_KEY}`
      );
      
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }
      
      const data = await response.json();
      return data.results || [];
    } else {
      // Return mock video data
      return [
        {
          id: 'mock1',
          key: 'dQw4w9WgXcQ', // Rick Astley - Never Gonna Give You Up
          name: 'Official Trailer',
          type: 'Trailer',
          site: 'YouTube'
        }
      ];
    }
  } catch (error) {
    console.error('Error fetching movie videos:', error);
    return [];
  }
}

// Health check for backend
export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE}/api/health`);
    return response.ok;
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
}