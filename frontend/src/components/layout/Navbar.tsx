import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAutoHideNavbar } from '../../hooks/useAutoHideNavbar';
import { PrimaryButton } from '../ui/Buttons';
import {
  LogOut,
  Shield,
  MapPin,
  Phone,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Menu,
  X
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isSuperAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const navbarVisible = useAutoHideNavbar(headerRef, { isMenuOpen: mobileMenuOpen });

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleBrandClick = (e: React.MouseEvent) => {
    setMobileMenuOpen(false);
    if (window.location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToAnchor = (id: string) => {
    setMobileMenuOpen(false);
    if (window.location.pathname === '/') {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/#${id}`);
    }
  };

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 w-full transition-transform duration-300 ease-in-out shadow-md ${
        navbarVisible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      {/* Main Navigation Bar */}
      <div className="bg-[#191e24] text-white backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between">
          {/* Brand Logo */}
          <Link
            to="/"
            onClick={handleBrandClick}
            title="Confera Platform"
            className="flex items-center space-x-3 group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#ea580c] to-[#FF6B00] flex items-center justify-center text-white shadow-[0_4px_12px_rgba(255,107,0,0.35)] group-hover:scale-105 transition-transform duration-200">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-sans text-[20px] font-extrabold text-white tracking-tight group-hover:text-orange-400 transition-colors leading-tight">
                CONFERA
              </span>
              <span className="text-[10px] text-orange-400 font-bold tracking-[1.5px] uppercase leading-none mt-0.5">
                CONFERENCE PLATFORM
              </span>
            </div>
          </Link>

          {/* Center Navigation Links (Matching Exact Section Order) */}
          <nav className="hidden lg:flex items-center space-x-8 text-[13px] font-bold uppercase tracking-wider text-slate-300">
            <button
              onClick={handleBrandClick}
              className="text-[#FF6B00] hover:text-orange-400 transition-colors"
            >
              HOME
            </button>
            <button
              onClick={() => scrollToAnchor('services')}
              className="hover:text-white transition-colors"
            >
              Services
            </button>
            <button
              onClick={() => scrollToAnchor('templates')}
              className="hover:text-white transition-colors"
            >
              Templates
            </button>
            <button
              onClick={() => scrollToAnchor('about')}
              className="hover:text-white transition-colors"
            >
              About Us
            </button>
            <button
              onClick={() => scrollToAnchor('faq')}
              className="hover:text-white transition-colors"
            >
              FAQ
            </button>
            <button
              onClick={() => scrollToAnchor('contact')}
              className="hover:text-white transition-colors"
            >
              Contact Us
            </button>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center space-x-3 text-sm">
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                {/* Account role pill */}
                <div className="hidden sm:flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-white">
                  {isSuperAdmin && <Shield className="w-3.5 h-3.5 text-amber-400" />}
                  <span className="font-medium truncate max-w-[120px]">
                    {user?.name || user?.email}
                  </span>
                  <span
                    className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${isSuperAdmin
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      }`}
                  >
                    {isSuperAdmin ? 'SUPER ADMIN' : 'ORGANIZER'}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  className="inline-flex items-center space-x-1 px-3 py-2 rounded-full text-xs font-medium text-slate-400 hover:text-white hover:bg-white/10 transition"
                  title="Sign out of account"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/register?mode=login"
                  className="text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white px-3 py-2 transition-colors hidden sm:inline-block"
                >
                  Sign In
                </Link>

                <PrimaryButton
                  to="/register"
                  size="sm"
                  className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-[#FF6B00] hover:bg-[#e05e00] text-white rounded-full shadow-[0_2px_12px_rgba(255,107,0,0.4)]"
                >
                  Register
                </PrimaryButton>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden px-4 pt-2 pb-6 border-t border-white/10 bg-[#191e24] space-y-2">
            <button
              onClick={handleBrandClick}
              className="w-full text-left py-2.5 px-4 rounded-xl text-sm font-bold uppercase tracking-wider text-[#FF6B00] hover:bg-white/5 transition"
            >
              HOME
            </button>
            <button
              onClick={() => scrollToAnchor('services')}
              className="w-full text-left py-2.5 px-4 rounded-xl text-sm font-bold uppercase tracking-wider text-slate-200 hover:text-white hover:bg-white/5 transition"
            >
              Services
            </button>
            <button
              onClick={() => scrollToAnchor('templates')}
              className="w-full text-left py-2.5 px-4 rounded-xl text-sm font-bold uppercase tracking-wider text-slate-200 hover:text-white hover:bg-white/5 transition"
            >
              Templates
            </button>
            <button
              onClick={() => scrollToAnchor('about')}
              className="w-full text-left py-2.5 px-4 rounded-xl text-sm font-bold uppercase tracking-wider text-slate-200 hover:text-white hover:bg-white/5 transition"
            >
              About Us
            </button>
            <button
              onClick={() => scrollToAnchor('faq')}
              className="w-full text-left py-2.5 px-4 rounded-xl text-sm font-bold uppercase tracking-wider text-slate-200 hover:text-white hover:bg-white/5 transition"
            >
              FAQ
            </button>
            <button
              onClick={() => scrollToAnchor('contact')}
              className="w-full text-left py-2.5 px-4 rounded-xl text-sm font-bold uppercase tracking-wider text-slate-200 hover:text-white hover:bg-white/5 transition"
            >
              Contact Us
            </button>
            {!isAuthenticated && (
              <div className="pt-2 border-t border-white/10">
                <Link
                  to="/register?mode=login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-2.5 px-4 text-sm font-bold uppercase tracking-wider text-slate-300 hover:text-white"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;