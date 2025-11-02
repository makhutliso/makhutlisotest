import React, { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

export default function AuthPage() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center align-items-center min-vh-100 bg-dark">
      <div className="col-md-5">
        <div className="card shadow-lg border-0">
          <div className="card-body p-5">
            <div className="text-center mb-4">
              <h1 className="display-6 fw-bold text-primary mb-2">🎬 MovieReview</h1>
              <p className="text-muted">
                {isRegistering ? 'Join our community of cinephiles' : 'Welcome back, film enthusiast!'}
              </p>
            </div>
            
            {error && <div className="alert alert-danger">{error}</div>}
            
            <form onSubmit={isRegistering ? handleRegister : handleLogin}>
              <div className="mb-4">
                <label className="form-label fw-semibold">Email Address</label>
                <input
                  type="email"
                  className="form-control form-control-lg"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold">Password</label>
                <input
                  type="password"
                  className="form-control form-control-lg"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  minLength={6}
                />
                <div className="form-text">
                  {isRegistering ? 'Password must be at least 6 characters long' : 'Enter your password to continue'}
                </div>
              </div>
              
              <button 
                className="btn btn-primary btn-lg w-100 mb-4 py-2" 
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    {isRegistering ? 'Creating Account...' : 'Signing In...'}
                  </>
                ) : (
                  isRegistering ? 'Create Account' : 'Sign In to MovieReview'
                )}
              </button>
            </form>

            <div className="text-center">
              {isRegistering ? (
                <p className="text-muted">
                  Already have an account?{' '}
                  <button 
                    className="btn btn-link p-0 fw-semibold text-primary" 
                    onClick={() => setIsRegistering(false)}
                    disabled={loading}
                  >
                    Sign in here
                  </button>
                </p>
              ) : (
                <p className="text-muted">
                  New to MovieReview?{' '}
                  <button 
                    className="btn btn-link p-0 fw-semibold text-primary" 
                    onClick={() => setIsRegistering(true)}
                    disabled={loading}
                  >
                    Create an account
                  </button>
                </p>
              )}
            </div>

            <div className="mt-4 pt-4 border-top text-center">
              <small className="text-muted">
                Join thousands of movie enthusiasts sharing their cinematic experiences
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}