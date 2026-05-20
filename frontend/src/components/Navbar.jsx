import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, PlusSquare, LayoutDashboard, User, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user && location.pathname === '/login') return null;

  const navItems = [
    { name: 'Feed', path: '/', icon: Home },
    { name: 'Report', path: '/report', icon: PlusSquare },
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  ];

  if (user?.role === 'admin') {
    navItems.push({ name: 'Admin', path: '/admin', icon: ShieldCheck });
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between glass-card px-6 py-3 border-white/5">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
            <span className="text-white font-black text-xl">N</span>
          </div>
          <div className="flex flex-col">
            <span className="text-white font-black tracking-tighter text-lg leading-tight">NAGRIK</span>
            <span className="text-primary-glow text-[10px] font-bold uppercase tracking-widest leading-none">Intelligence</span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 font-semibold text-sm transition-colors relative py-1 ${
                  isActive ? 'text-primary' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Icon size={18} />
                {item.name}
                {isActive && (
                  <motion.div
                    layoutId="nav-underline"
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-secondary"
                  />
                )}
              </Link>
            );
          })}
        </div>

        {user ? (
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end mr-2">
              <span className="text-xs font-bold text-white leading-none">{user.name}</span>
              <span className="text-[10px] text-gray-500 font-medium uppercase tracking-tighter">{user.role}</span>
            </div>
            <div className="w-10 h-10 rounded-full border-2 border-primary/30 p-0.5 overflow-hidden ring-4 ring-primary/10">
              <img src={user.profilePhoto} alt={user.name} className="w-full h-full object-cover rounded-full" />
            </div>
            <button
              onClick={logout}
              className="p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        ) : (
          <Link to="/login" className="btn-primary py-2 px-4 text-sm">Sign In</Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
