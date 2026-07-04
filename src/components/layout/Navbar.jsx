import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, TrendingUp, LayoutDashboard, LogOut, Target, FileText, IdCard, BookOpen } from 'lucide-react';
import { base44 } from '@/api/base44Client';

function GFXLogo({ compact }) {
  return (
    <div className="flex items-center gap-3">
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" className="flex-shrink-0">
        <defs>
          <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C5A059" />
            <stop offset="100%" stopColor="#8E6C3A" />
          </linearGradient>
          <linearGradient id="arrowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C5A059" />
            <stop offset="100%" stopColor="#D4AF37" />
          </linearGradient>
        </defs>
        {/* Diamond */}
        <rect x="2" y="2" width="32" height="32" rx="6" transform="rotate(0 18 18)" fill="none" stroke="url(#goldGrad)" strokeWidth="1.5" opacity="0.6"/>
        {/* Inner bars */}
        <rect x="12" y="10" width="4" height="16" rx="1" fill="url(#goldGrad)" opacity="0.8"/>
        <rect x="18" y="10" width="4" height="16" rx="1" fill="url(#goldGrad)" opacity="0.5"/>
        <rect x="24" y="10" width="2" height="16" rx="1" fill="url(#goldGrad)" opacity="0.3"/>
      </svg>
      {!compact && (
        <div>
          <div className="flex items-baseline">
            <span className="font-bold text-lg tracking-wider text-white">GF</span>
            <span className="font-bold text-lg tracking-wider relative">
              <span className="text-white">X</span>
              <svg width="12" height="14" viewBox="0 0 12 14" className="inline-block ml-0.5 -mb-0.5" fill="url(#arrowGrad)">
                <path d="M0 7L6 0L12 7L6 14L0 7Z" />
              </svg>
            </span>
          </div>
          <div className="h-px w-full bg-gradient-to-r from-[#C5A059] to-[#8E6C3A] my-0.5" />
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#C5A059] font-medium">
            Groupe Financier Excellence
          </p>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const location = useLocation();

  const links = [
    { path: '/', label: 'Tableau de bord', icon: LayoutDashboard },
    { path: '/assurances', label: 'Assurances', icon: Shield },
    { path: '/placements', label: 'Placements', icon: TrendingUp },
    { path: '/leads', label: 'Leads', icon: Target },
    { path: '/clauses', label: 'Closes', icon: FileText },
    { path: '/codes-vente', label: 'Codes vente', icon: IdCard },
    { path: '/scripts', label: 'Scripts', icon: BookOpen },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-[#051326] border-b border-[#1A2A45]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center">
            <GFXLogo />
          </Link>

          <div className="flex items-center gap-1">
            {links.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(path)
                    ? 'bg-[#C5A059]/15 text-[#C5A059]'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden md:inline">{label}</span>
              </Link>
            ))}
          </div>

          <button
            onClick={() => base44.auth.logout()}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white/50 hover:text-white hover:bg-white/5 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </div>
      </div>
    </nav>
  );
}