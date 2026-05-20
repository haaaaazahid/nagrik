import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Terminal, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import { useAuth } from '../context/AuthContext';

const AdminLogin = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '', accessCode: '' });
  const [loading, setLoading] = useState(false);
  const { loginWithEmail, authError } = useAuth();

  const handleAdminAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // In a real app, we'd verify the accessCode or use a separate admin endpoint
      await loginWithEmail(credentials.email, credentials.password);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const inputClasses = "w-full bg-black/40 border border-red-500/20 rounded-xl px-12 py-4 text-white focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 transition-all placeholder:text-gray-700 font-mono text-sm uppercase tracking-widest";

  return (
    <AuthLayout 
      title="ADMIN ACCESS" 
      subtitle="RESTRICTED AREA. AUTHORIZED PERSONNEL ONLY."
      showGlow={false}
    >
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#ff0000 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-8 relative z-10"
      >
        <div className="flex justify-center">
          <div className="p-4 rounded-full bg-red-500/10 border border-red-500/20 animate-pulse">
            <ShieldAlert className="text-red-500" size={48} />
          </div>
        </div>

        <form onSubmit={handleAdminAuth} className="space-y-6">
          <div className="relative group">
            <Terminal className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500/50" size={18} />
            <input
              type="email"
              required
              placeholder="ADMIN_IDENTIFIER"
              className={inputClasses}
              value={credentials.email}
              onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500/50" size={18} />
            <input
              type="password"
              required
              placeholder="ENCRYPTION_KEY"
              className={inputClasses}
              value={credentials.password}
              onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
            />
          </div>

          <div className="relative group">
            <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500/50" size={18} />
            <input
              type="text"
              required
              placeholder="2FA_SECURE_CODE"
              className={inputClasses}
              value={credentials.accessCode}
              onChange={(e) => setCredentials({ ...credentials, accessCode: e.target.value })}
            />
          </div>

          {authError && (
            <p className="text-[10px] text-red-500 font-black text-center uppercase tracking-widest animate-bounce">
              ACCESS_DENIED: {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/50 text-red-500 py-4 rounded-xl font-black tracking-[0.3em] uppercase flex items-center justify-center gap-3 transition-all active:scale-95 group shadow-[0_0_20px_rgba(239,68,68,0.1)]"
          >
            {loading ? 'AUTHENTICATING...' : 'INITIALIZE UPLINK'}
            <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
          </button>
        </form>

        <div className="text-center">
          <Link to="/login" className="text-[10px] text-gray-600 hover:text-gray-400 font-black uppercase tracking-[0.2em] transition-colors">
            ← Return to Public Terminal
          </Link>
        </div>
      </motion.div>

      {/* Security Scanning Line */}
      <motion.div 
        animate={{ top: ['0%', '100%', '0%'] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="absolute left-0 w-full h-[1px] bg-red-500/30 blur-sm pointer-events-none"
      />
    </AuthLayout>
  );
};

export default AdminLogin;
