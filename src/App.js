import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Browse from './pages/Browse';
import MovieDetail from './pages/MovieDetail';
import Profile from './pages/Profile';
import About from './pages/About';
import AuthPage from './pages/AuthPage';
import AllReviews from './pages/AllReviews';
import EditReview from './pages/EditReview';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center bg-dark min-vh-100">
        <div className="text-center text-white">
          <div className="spinner-border text-primary mb-3" role="status" style={{width: '3rem', height: '3rem'}}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <h4>🎬 CineReview</h4>
          <p className="text-muted">Loading your cinematic experience...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="App">
        {user && <Navbar />}
        <main className={user ? "main-content" : ""}>
          <Routes>
            {!user ? (
              <>
                <Route path="/auth" element={<AuthPage />} />
                <Route path="*" element={<Navigate to="/auth" replace />} />
              </>
            ) : (
              <>
                <Route path="/" element={<Home />} />
                <Route path="/browse" element={<Browse />} />
                <Route path="/movie/:id" element={<MovieDetail />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/all-reviews" element={<AllReviews />} />
                <Route path="/edit-review/:reviewId" element={<EditReview />} />
                <Route path="/about" element={<About />} />
                <Route path="/auth" element={<Navigate to="/" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </>
            )}
          </Routes>
        </main>
      </div>

      <style jsx>{`
        .main-content {
          margin-top: 80px; /* Adjust based on navbar height */
          min-height: calc(100vh - 80px);
        }
      `}</style>
    </BrowserRouter>
  );
}

export default App;