import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const EmailAuth = ({ mode = 'login' }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '', name: '' });
  const [loading, setLoading] = useState(false);
  const { loginWithEmail, signupWithEmail, authError } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(formData.email, formData.password);
      } else {
        await signupWithEmail(formData.email, formData.password, formData.name);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const inputClasses = "w-full bg-white/5 border border-white/10 rounded-xl px-12 py-4 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-gray-600 font-bold";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {mode === 'signup' && (
        <div className="relative group">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" size={20} />
          <input
            type="text"
            required
            placeholder="Full Name"
            className={inputClasses}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
      )}

      <div className="relative group">
        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" size={20} />
        <input
          type="email"
          required
          placeholder="Email Address"
          className={inputClasses}
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
      </div>

      <div className="relative group">
        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" size={20} />
        <input
          type={showPassword ? 'text' : 'password'}
          required
          placeholder="Password"
          className={inputClasses}
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {authError && (
        <motion.p 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="text-xs text-red-500 font-bold text-center"
        >
          {authError}
        </motion.p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full btn-primary py-4 rounded-2xl flex items-center justify-center gap-3 group relative overflow-hidden"
      >
        <span className="relative z-10 font-black tracking-widest uppercase">
          {loading ? 'Processing...' : (mode === 'login' ? 'Secure Login' : 'Create Account')}
        </span>
        <ArrowRight className="relative z-10 group-hover:translate-x-1 transition-transform" size={20} />
        
        {/* Glow effect on hover */}
        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
      </button>

      {mode === 'login' && (
        <div className="text-center">
          <button type="button" className="text-xs text-gray-500 hover:text-primary font-bold transition-colors uppercase tracking-widest">
            Forgot Credentials?
          </button>
        </div>
      )}
    </form>
  );
};

export default EmailAuth;
