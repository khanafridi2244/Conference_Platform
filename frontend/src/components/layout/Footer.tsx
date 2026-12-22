import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Mail,
  ChevronRight,
  CheckCircle2,
  Globe
} from 'lucide-react';

export const Footer: React.FC = () => {
  const navigate = useNavigate();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleBrandClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <footer
      className="bg-[#16423C] text-white pt-16 pb-10 relative overflow-hidden"
      style={{ clipPath: 'inset(0)' }}
    >
      {/* Fixed Footer Background Layer — stays stationary in viewport while footer content scrolls over it */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-[#16423C]" aria-hidden="true">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('images/home bg.avif')" }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(22, 66, 60, 0.92) 0%, rgba(22, 66, 60, 0.84) 55%, rgba(13, 23, 24, 0.88) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Main 4-Column Acara Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          {/* Column 1: Brand Info & Contact */}
          <div className="md:col-span-4 space-y-4">
            <Link
              to="/"
              onClick={handleBrandClick}
              title="Confera Platform"
              className="flex items-center space-x-3 group cursor-pointer inline-flex"
            >
              <div className="w-10 h-10 rounded-full bg-[#4CA986] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform duration-200">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <div>
                <span className="font-sans text-xl font-bold tracking-tight text-white group-hover:text-[#9DE2CC] transition-colors">
                  CONFERA
                </span>
                <span className="text-[10px] text-[#9DE2CC] block tracking-[1.5px] uppercase -mt-0.5 font-semibold">
                  CONFERENCE PLATFORM
                </span>
              </div>
            </Link>

            <p className="text-sm text-white/75 leading-relaxed max-w-sm font-normal">
              The high-performance, multi-tenant platform for technology summits, conferences, live music productions, and academic gatherings.
            </p>

            <div className="space-y-2 pt-1 text-xs text-white/80">
              <div className="flex items-center space-x-2.5">
                <MapPin className="w-4 h-4 text-[#9DE2CC] shrink-0" />
                <span>KPTIB Peshawar KPK, Pakistan</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-[#9DE2CC] shrink-0" />
                <span>enterprise@confera.io</span>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Link */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-sm font-semibold text-white mb-4">
              Quick Link
            </h4>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <a href="/#about" className="inline-flex items-center gap-1.5 hover:text-[#9DE2CC] transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#9DE2CC]" />
                  <span>About Us</span>
                </a>
              </li>
              <li>
                <a href="/#services" className="inline-flex items-center gap-1.5 hover:text-[#9DE2CC] transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#9DE2CC]" />
                  <span>Services</span>
                </a>
              </li>
              <li>
                <a href="/#templates" className="inline-flex items-center gap-1.5 hover:text-[#9DE2CC] transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#9DE2CC]" />
                  <span>Templates</span>
                </a>
              </li>
              <li>
                <a href="/#faq" className="inline-flex items-center gap-1.5 hover:text-[#9DE2CC] transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#9DE2CC]" />
                  <span>FAQ</span>
                </a>
              </li>
              <li>
                <a href="/#contact" className="inline-flex items-center gap-1.5 hover:text-[#9DE2CC] transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#9DE2CC]" />
                  <span>Contact</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Our Service */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-sm font-semibold text-white mb-4">
              Our Service
            </h4>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/sites/tech-innovators-2026" className="inline-flex items-center gap-1.5 hover:text-[#9DE2CC] transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#9DE2CC]" />
                  <span>Live Summit</span>
                </Link>
              </li>
              <li>
                <Link to="/register" className="inline-flex items-center gap-1.5 hover:text-[#9DE2CC] transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#9DE2CC]" />
                  <span>Organizer Studio</span>
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="inline-flex items-center gap-1.5 hover:text-[#9DE2CC] transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#9DE2CC]" />
                  <span>Dashboard</span>
                </Link>
              </li>
              <li>
                <Link to="/admin" className="inline-flex items-center gap-1.5 hover:text-[#9DE2CC] transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#9DE2CC]" />
                  <span>Super Admin</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Get Exclusive Insight (Acara Newsletter Pill Form) */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-sm font-semibold text-white">
              Get Exclusive Insight
            </h4>
            <p className="text-xs text-white/75 leading-relaxed">
              Receive conference platform updates, new template releases, and organizer best practices.
            </p>

            {subscribed ? (
              <div className="p-3.5 rounded-2xl bg-white/10 border border-[#9DE2CC]/30 text-xs text-[#9DE2CC] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Subscribed! Thank you for joining Confera updates.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-3">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Your Email Address"
                  className="w-full px-5 py-3 rounded-full bg-white text-sm text-[#0D1718] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#9DE2CC]"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#4CA986] hover:bg-[#9DE2CC] hover:text-[#0D1718] text-white text-sm font-semibold transition-colors"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/65">
          <p>© {new Date().getFullYear()} Confera Platform Inc. All rights reserved.</p>
          <div className="flex items-center space-x-6">
            <span className="inline-flex items-center gap-1.5 text-[#9DE2CC]">
              <Globe className="w-3.5 h-3.5" />
              <span>99.99% Uptime</span>
            </span>
            <span className="hover:text-white cursor-pointer transition">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer transition">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
