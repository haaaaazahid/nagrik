import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { Shield, MapPin, Radio, Zap, Mail, Phone, Fingerprint } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import EmailAuth from '../components/auth/EmailAuth';
import PhoneAuth from '../components/auth/PhoneAuth';

const Login = () => {
  const { user, loginWithGoogle } = useAuth();
  const [activeTab, setActiveTab] = useState('google'); // 'google', 'email', 'phone'

  if (user) return <Navigate to="/" />;

  const tabs = [
    { id: 'google', icon: Fingerprint, label: 'Identity' },
    { id: 'email', icon: Mail, label: 'Email' },
    { id: 'phone', icon: Phone, label: 'Phone' },
  ];

  return (
    <div className="min-h-screen pt-12">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center px-4">
        {/* Left side: Branding & Features (Preserved from original) */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-12 hidden lg:block"
        >
          <div className="space-y-6">
            <h1 className="text-7xl font-black tracking-tighter leading-none">
              Empowering <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
                Citizens.
              </span>
            </h1>
            <p className="text-xl text-gray-400 font-medium max-w-md leading-relaxed">
              The next-generation civic platform for real-time problem reporting and community action.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {[
              { icon: Radio, text: 'Real-time Alerts', color: 'text-primary' },
              { icon: MapPin, text: 'Exact Geo-Tagging', color: 'text-secondary' },
              { icon: Zap, text: 'Fast Resolution', color: 'text-accent' },
              { icon: Shield, text: 'Verified Issues', color: 'text-white' },
            ].map((item, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className="flex items-center gap-4 glass-card p-5 border-white/5 hover:border-white/20 transition-all group"
              >
                <div className={`p-3 rounded-xl bg-white/5 group-hover:scale-110 transition-transform ${item.color}`}>
                  <item.icon size={24} />
                </div>
                <span className="text-sm font-black tracking-widest uppercase">{item.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right side: Multi-Auth Card */}
        <div className="space-y-8">
          <AuthLayout 
            title="Secure Access" 
            subtitle="Initialize your session via protected protocols."
          >
            {/* Tab Switcher */}
            <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/10">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all relative ${
                    activeTab === tab.id ? 'text-white' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-white/10 border border-white/20 rounded-xl shadow-lg"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <tab.icon size={16} className="relative z-10" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="min-h-[300px]">
              <AnimatePresence mode="wait">
                {activeTab === 'google' && (
                  <motion.div
                    key="google"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-8 py-4"
                  >
                    <p className="text-center text-sm text-gray-500 font-bold px-8">
                      One-click authentication using your verified Google Identity.
                    </p>
                    <button
                      onClick={loginWithGoogle}
                      className="w-full flex items-center justify-center gap-4 bg-white text-black font-black py-5 rounded-2xl hover:bg-gray-200 transition-all active:scale-95 shadow-2xl group"
                    >
                      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
                      <span className="uppercase tracking-widest">Continue with Google</span>
                    </button>
                  </motion.div>
                )}

                {activeTab === 'email' && (
                  <motion.div
                    key="email"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <EmailAuth mode="login" />
                  </motion.div>
                )}

                {activeTab === 'phone' && (
                  <motion.div
                    key="phone"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <PhoneAuth />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="text-center">
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
                New to Nagrik? <Link to="/register" className="text-primary hover:underline">Register Identity</Link>
              </p>
            </div>
          </AuthLayout>

          {/* Admin Portal Button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex justify-center"
          >
            <Link 
              to="/admin-login"
              className="flex items-center gap-3 px-8 py-3 rounded-full bg-white/5 border border-white/10 text-gray-500 hover:text-red-500 hover:border-red-500/50 hover:bg-red-500/5 transition-all group"
            >
              <Shield size={16} className="group-hover:animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">Authorized Personnel Terminal</span>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;
