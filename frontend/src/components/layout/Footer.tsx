import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Globe
} from 'lucide-react';

export const Footer: React.FC = () => {
  const navigate = useNavigate();

  const handleBrandClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-white text-slate-800 pt-16 pb-12 border-t border-slate-200/90 relative">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-200">
          {/* Column 1: Brand Info */}
          <div className="md:col-span-5 space-y-4">
            <Link
              to="/"
              onClick={handleBrandClick}
              title="Confera Platform"
              className="flex items-center space-x-3 group cursor-pointer inline-flex"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#ea580c] to-[#f97316] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform duration-200">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <div>
                <span className="font-sans text-xl font-bold tracking-tight text-slate-900 group-hover:text-orange-500 transition-colors">
                  CONFERA
                </span>
                <span className="text-[10px] text-orange-500 block tracking-[1.5px] uppercase -mt-0.5 font-bold">
                  CONFERENCE PLATFORM
                </span>
              </div>
            </Link>

            <p className="text-sm text-slate-500 leading-relaxed max-w-sm font-normal">
              The high-performance, multi-tenant platform for technology summits, conferences, live music productions, and academic gatherings. Isolated databases, bespoke designs, and seamless registration pipelines.
            </p>

            <div className="space-y-2 pt-2 text-xs text-slate-500">
              <div className="flex items-center space-x-2">
                <MapPin className="w-3.5 h-3.5 text-[#f97316] shrink-0" />
                <span>KPTIB peshawar KPK, Pakistan</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-3.5 h-3.5 text-[#f97316] shrink-0" />
                <span>enterprise@confera.io</span>
              </div>
            </div>
          </div>

          {/* Column 2: Platform Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[1.5px] text-slate-900 mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-500">
              <li>
                <a href="/#about" className="hover:text-slate-900 transition-colors">About Us</a>
              </li>
              <li>
                <a href="/#events" className="hover:text-slate-900 transition-colors">Events</a>
              </li>
              <li>
                <a href="/#templates" className="hover:text-slate-900 transition-colors">Templates</a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-slate-900 transition-colors">How It Works</a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-slate-900 transition-colors">FAQ</a>
              </li>
              <li>
                <a href="/#contact" className="hover:text-slate-900 transition-colors">Contact</a>
              </li>
            </ul>
          </div>

          {/* Column 3: Solutions */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[1.5px] text-slate-900 mb-4">
              Solutions
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-500">
              <li>
                <Link to="/sites/tech-innovators-2026" className="hover:text-slate-900 transition-colors">
                  Live Summit Demo
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-slate-900 transition-colors">
                  Organizer Studio
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-slate-900 transition-colors">
                  Conference Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-slate-900 transition-colors">
                  Super Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Trust & Reliability */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[1.5px] text-slate-900 mb-4">
              Security & Trust
            </h4>
            <div className="bg-[#f8faff] p-5 rounded-[20px] border border-slate-200 space-y-3 shadow-sm">
              <div className="flex items-center space-x-2 text-xs font-bold text-slate-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Multi-Tenant Architecture</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Strict database-level isolation, encrypted JWT sessions, and zero cross-tenant leakage guaranteed.
              </p>
              <div className="flex items-center space-x-2 text-[11px] text-emerald-700 font-semibold pt-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>99.99% Platform Uptime</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Confera Platform Inc. All rights reserved.</p>
          <div className="flex items-center space-x-6">
            <span className="hover:text-slate-700 cursor-pointer transition">Privacy Policy</span>
            <span className="hover:text-slate-700 cursor-pointer transition">Terms of Service</span>
            <span className="hover:text-slate-700 cursor-pointer transition">System Status</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
