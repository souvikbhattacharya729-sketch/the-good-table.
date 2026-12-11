import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Utensils, LogOut, ArrowRight, CalendarCheck, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Utensils size={16} />
          </span>
          <span className="brand-wordmark">the good table.</span>
        </Link>

        <nav className="nav-links">
          {user ? (
            <>
              {user.role === 'customer' && (
                <>
                  <Link to="/dashboard" className={isActive('/dashboard')}>
                    Tables
                  </Link>
                  <Link to="/my-bookings" className={isActive('/my-bookings')}>
                    <CalendarCheck size={15} />
                    <span>My Bookings</span>
                  </Link>
                </>
              )}

              {user.role === 'admin' && (
                <Link to="/admin" className={isActive('/admin')}>
                  <ShieldCheck size={15} />
                  <span>Admin Panel</span>
                </Link>
              )}

              <span className="nav-phone">(212) 555-0148</span>

              <div className="user-pill">
                <span className="user-name">{user.name}</span>
                <span className={`role-badge role-${user.role}`}>{user.role}</span>
              </div>

              <button type="button" onClick={handleLogout} className="btn btn-dark btn-sm">
                <LogOut size={14} />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <>
              <a href="/#our-story" className="nav-link">
                Our story
              </a>
              <a href="/#find-table" className="nav-link">
                Tables
              </a>
              <span className="nav-phone">(212) 555-0148</span>
              <Link to="/login" className="btn btn-dark btn-sm">
                <span>Sign in</span>
                <ArrowRight size={14} />
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
