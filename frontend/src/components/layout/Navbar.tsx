import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LogOut,
  Shield,
  Menu,
  X
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isSuperAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>('home');

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const handleBrandClick = (e: React.MouseEvent) => {
    setMobileMenuOpen(false);
    setActiveNav('home');
    if (window.location.pathname === '/') {
      e.preventDefault();
      if (window.location.hash) {
        window.history.replaceState(null, '', '/');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToAnchor = (id: string) => {
    setMobileMenuOpen(false);
    setActiveNav(id);
    if (window.location.pathname === '/') {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/#${id}`);
    }
  };

  const navItems = [
    { id: 'home', label: 'Home', onClick: handleBrandClick },
    { id: 'services', label: 'Services', onClick: () => scrollToAnchor('services') },
    { id: 'templates', label: 'Templates', onClick: () => scrollToAnchor('templates') },
    { id: 'about', label: 'About us', onClick: () => scrollToAnchor('about') },
    { id: 'faq', label: 'FAQ', onClick: () => scrollToAnchor('faq') },
    { id: 'contact', label: 'Contact us', onClick: () => scrollToAnchor('contact') },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-3.5 pointer-events-none">
      <nav
        aria-label="Main"
        className={`pointer-events-auto max-w-[1240px] mx-auto flex flex-wrap lg:flex-nowrap items-center gap-3 lg:gap-4 px-4 py-2 pr-2.5 backdrop-blur-[14px] border border-[#9be3c6]/22 shadow-[0_10px_30px_rgba(0,0,0,0.25)] transition-all duration-200 ${
          mobileMenuOpen ? 'rounded-[26px] pb-4' : 'rounded-full'
        }`}
        style={{ backgroundColor: 'rgba(22, 64, 58, 0.72)' }}
      >
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={handleBrandClick}
          title="Confera Platform"
          className="flex items-center gap-3 text-white font-bold tracking-tight shrink-0 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#9be3c6] focus-visible:outline-offset-2 rounded-full"
        >
          <span className="w-[42px] h-[42px] rounded-full bg-[#4aa883] ring-4 ring-[#9be3c6]/20 grid place-items-center text-white shadow-sm shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[19px] font-bold text-white tracking-tight">Confera</span>
            <span className="text-[12px] font-medium text-[#9be3c6]/90 mt-0.5">Conference platform</span>
          </span>
        </Link>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-label="Menu"
          className="lg:hidden ml-auto w-[38px] h-[38px] rounded-full border border-white/30 text-white flex items-center justify-center hover:bg-white/10 transition focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#9be3c6] focus-visible:outline-offset-2"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>

        {/* Center Navigation Links */}
        <ul
          className={`${
            mobileMenuOpen ? 'flex flex-col w-full pt-2' : 'hidden'
          } lg:flex lg:flex-row lg:w-auto lg:pt-0 items-stretch lg:items-center gap-1 mx-auto list-none m-0 p-0`}
        >
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={item.onClick}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full lg:w-auto text-left lg:text-center block px-4 py-2 text-sm font-medium rounded-full transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#9be3c6] focus-visible:outline-offset-2 ${
                    isActive
                      ? 'bg-[#9be3c6]/20 text-[#9be3c6]'
                      : 'text-[#d7ebe4] hover:bg-white/[0.08]'
                  }`}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Right Actions */}
        <div
          className={`${
            mobileMenuOpen ? 'flex w-full pt-2 border-t border-white/10' : 'hidden'
          } lg:flex lg:w-auto lg:pt-0 lg:border-t-0 items-center justify-end gap-1.5 shrink-0`}
        >
          {isAuthenticated ? (
            <div className="flex items-center gap-2 w-full lg:w-auto justify-between lg:justify-end">
              <Link
                to={isSuperAdmin ? '/admin' : '/dashboard'}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-white hover:bg-white/15 transition"
              >
                {isSuperAdmin && <Shield className="w-3.5 h-3.5 text-[#9be3c6]" />}
                <span className="font-medium truncate max-w-[110px]">
                  {user?.name || user?.email}
                </span>
                <span
                  className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                    isSuperAdmin
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                      : 'bg-[#4aa883]/30 text-[#9be3c6] border border-[#9be3c6]/40'
                  }`}
                >
                  {isSuperAdmin ? 'SUPER ADMIN' : 'ORGANIZER'}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-[#d7ebe4] hover:text-white hover:bg-white/10 transition"
                title="Sign out of account"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 w-full lg:w-auto justify-end">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-white text-sm font-medium px-3.5 py-2 rounded-full hover:bg-white/[0.08] transition focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#9be3c6] focus-visible:outline-offset-2"
              >
                Sign in
              </Link>

              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="bg-white hover:bg-[#d7ebe4] text-[#12302b] text-sm font-semibold px-5 py-2.5 rounded-full transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#9be3c6] focus-visible:outline-offset-2"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
