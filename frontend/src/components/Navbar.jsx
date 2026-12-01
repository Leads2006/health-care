import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { 
  Activity, 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  TrendingUp, 
  User as UserIcon, 
  ShieldAlert, 
  LogOut, 
  Menu, 
  X 
} from 'lucide-react';
import useAuth from '../hooks/useAuth';

export const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItemClass = ({ isActive }) =>
    `nav-link ${isActive ? 'active' : ''}`;

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backgroundColor: 'rgba(10, 15, 29, 0.85)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(148, 163, 184, 0.12)',
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0.85rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand Logo */}
        <Link
          to={isAuthenticated ? '/dashboard' : '/login'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            textDecoration: 'none',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 15px rgba(6, 182, 212, 0.4)',
            }}
          >
            <Activity size={20} color="#ffffff" />
          </div>
          <div>
            <span
              style={{
                fontFamily: 'Outfit',
                fontWeight: 700,
                fontSize: '1.15rem',
                color: '#f8fafc',
                letterSpacing: '-0.02em',
                display: 'block',
                lineHeight: 1.1,
              }}
            >
              Intelli<span style={{ color: '#06b6d4' }}>Health</span>
            </span>
            <span
              style={{
                fontSize: '0.65rem',
                fontWeight: 600,
                color: '#64748b',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              Parameter Analytics
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        {isAuthenticated && (
          <div
            className="desktop-nav"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <NavLink to="/dashboard" className={navItemClass}>
              <LayoutDashboard size={16} />
              <span>Dashboard</span>
            </NavLink>

            <NavLink to="/health-entry" className={navItemClass}>
              <PlusCircle size={16} />
              <span>New Entry</span>
            </NavLink>

            <NavLink to="/history" className={navItemClass}>
              <History size={16} />
              <span>History</span>
            </NavLink>

            <NavLink to="/trends" className={navItemClass}>
              <TrendingUp size={16} />
              <span>Trends</span>
            </NavLink>

            <NavLink to="/profile" className={navItemClass}>
              <UserIcon size={16} />
              <span>Profile</span>
            </NavLink>

            {user?.is_admin && (
              <NavLink to="/admin" className={navItemClass}>
                <ShieldAlert size={16} />
                <span>Admin</span>
              </NavLink>
            )}
          </div>
        )}

        {/* Right Action Area */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          {isAuthenticated ? (
            <>
              <div
                className="user-pill"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '9999px',
                  backgroundColor: 'rgba(30, 41, 59, 0.7)',
                  border: '1px solid rgba(148, 163, 184, 0.15)',
                }}
              >
                <div
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: user?.is_admin ? '#f43f5e' : '#06b6d4',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  {user?.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <span style={{ fontSize: '0.85rem', fontWeight: 500, color: '#e2e8f0' }}>
                  {user?.name?.split(' ')[0]}
                </span>
                {user?.is_admin && (
                  <span
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      backgroundColor: 'rgba(244, 63, 94, 0.2)',
                      color: '#f43f5e',
                      padding: '0.1rem 0.4rem',
                      borderRadius: '4px',
                      textTransform: 'uppercase',
                    }}
                  >
                    Admin
                  </span>
                )}
              </div>

              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm"
                title="Log Out"
                style={{ padding: '0.45rem 0.75rem' }}
              >
                <LogOut size={15} />
                <span className="logout-text">Logout</span>
              </button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="mobile-menu-btn"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  display: 'none',
                  padding: '0.4rem',
                }}
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile dropdown navigation */}
      {isAuthenticated && mobileMenuOpen && (
        <div
          className="mobile-nav"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            padding: '1rem 1.5rem',
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            borderTop: '1px solid rgba(148, 163, 184, 0.1)',
          }}
        >
          <NavLink to="/dashboard" onClick={() => setMobileMenuOpen(false)} className={navItemClass}>
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/health-entry" onClick={() => setMobileMenuOpen(false)} className={navItemClass}>
            <PlusCircle size={16} />
            <span>New Entry</span>
          </NavLink>
          <NavLink to="/history" onClick={() => setMobileMenuOpen(false)} className={navItemClass}>
            <History size={16} />
            <span>History</span>
          </NavLink>
          <NavLink to="/trends" onClick={() => setMobileMenuOpen(false)} className={navItemClass}>
            <TrendingUp size={16} />
            <span>Trends</span>
          </NavLink>
          <NavLink to="/profile" onClick={() => setMobileMenuOpen(false)} className={navItemClass}>
            <UserIcon size={16} />
            <span>Profile</span>
          </NavLink>
          {user?.is_admin && (
            <NavLink to="/admin" onClick={() => setMobileMenuOpen(false)} className={navItemClass}>
              <ShieldAlert size={16} />
              <span>Admin</span>
            </NavLink>
          )}
        </div>
      )}

      <style>{`
        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.45rem 0.85rem;
          border-radius: 8px;
          color: #94a3b8;
          font-size: 0.88rem;
          font-weight: 500;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .nav-link:hover {
          color: #f8fafc;
          background-color: rgba(148, 163, 184, 0.08);
        }
        .nav-link.active {
          color: #06b6d4;
          background-color: rgba(6, 182, 212, 0.12);
          font-weight: 600;
        }
        @media (max-width: 900px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-menu-btn {
            display: block !important;
          }
          .logout-text {
            display: none;
          }
          .user-pill {
            display: none !important;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
