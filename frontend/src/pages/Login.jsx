import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to login. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') {
      setEmail('admin@restaurant.com');
      setPassword('Admin@123');
    } else {
      setEmail('customer@restaurant.com');
      setPassword('Customer@123');
    }
    setError('');
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-badge">
            <LogIn size={22} />
          </div>
          <h1>Welcome Back</h1>
          <p className="muted">Sign in to manage restaurant tables or reservations</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-box">
          <span className="demo-label">Quick Demo Credentials:</span>
          <div className="demo-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('customer')}>
              Demo Customer
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('admin')}>
              Demo Admin
            </button>
          </div>
        </div>

        <p className="auth-footer">
          New to the good table.? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
