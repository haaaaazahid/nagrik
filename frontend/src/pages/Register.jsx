import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import EmailAuth from '../components/auth/EmailAuth';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { loginWithGoogle } = useAuth();

  return (
    <AuthLayout 
      title="Create Identity" 
      subtitle="Join the Nagrik network and start empowering your city."
    >
      <EmailAuth mode="signup" />

      <div className="relative">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
        <div className="relative flex justify-center text-xs uppercase"><span className="bg-[#16161a] px-2 text-gray-500 font-black tracking-[0.2em]">Social Link</span></div>
      </div>

      <button
        onClick={loginWithGoogle}
        className="w-full flex items-center justify-center gap-4 bg-white text-black font-black py-4 rounded-2xl hover:bg-gray-200 transition-all active:scale-95 shadow-xl"
      >
        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
        <span className="uppercase tracking-widest text-sm">Signup with Google</span>
      </button>

      <div className="text-center">
        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
          Already verified? <Link to="/login" className="text-primary hover:underline">Secure Login</Link>
        </p>
      </div>

      <p className="text-[10px] text-center text-gray-600 font-bold uppercase tracking-widest leading-relaxed">
        By initializing, you agree to our <span className="text-gray-400 cursor-pointer hover:underline">Protocols</span> and <span className="text-gray-400 cursor-pointer hover:underline">Privacy Shield</span>.
      </p>
    </AuthLayout>
  );
};

export default Register;
