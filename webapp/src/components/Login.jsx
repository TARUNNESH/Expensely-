import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const { loginWithGoogle, loginWithEmail, registerWithEmail } = useAuth();
  
  const [isRegistering, setIsRegistering] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegistering) {
        if (!displayName.trim()) {
          throw new Error("Please enter your name.");
        }
        await registerWithEmail(email, password, displayName);
      } else {
        await loginWithEmail(email, password);
      }
    } catch (err) {
      console.error("Auth error:", err);
      setError(err.message || "Failed to authenticate.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <motion.div 
        className="login-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="login-header">
          <div className="login-icon-container">
            {isRegistering ? <UserPlus size={40} className="login-icon" /> : <LogIn size={40} className="login-icon" />}
          </div>
          <h2>{isRegistering ? 'Create an Account' : 'Welcome Back'}</h2>
          <p>{isRegistering ? 'Sign up to start tracking expenses.' : 'Sign in to continue to your dashboard.'}</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          {isRegistering && (
            <div className="form-group">
              <input 
                type="text" 
                placeholder="Full Name" 
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required={isRegistering}
                className="login-input"
              />
            </div>
          )}
          <div className="form-group">
            <input 
              type="email" 
              placeholder="Email address" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
              className="login-input"
            />
          </div>
          <div className="form-group">
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              className="login-input"
              minLength="6"
            />
          </div>
          
          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? 'Processing...' : (isRegistering ? 'Sign Up' : 'Sign In')}
          </button>
        </form>

        <div className="login-divider">
          <span>OR</span>
        </div>
        
        <button 
          type="button" 
          className="google-signin-btn" 
          onClick={async () => {
            try {
              setError('');
              setLoading(true);
              await loginWithGoogle();
            } catch (err) {
              setError(err.message || 'Failed to authenticate with Google.');
            } finally {
              setLoading(false);
            }
          }}
          disabled={loading}
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google Logo" className="google-logo" />
          Continue with Google
        </button>

        <div className="login-toggle">
          <button 
            type="button" 
            className="toggle-mode-btn"
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError('');
            }}
          >
            {isRegistering ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
