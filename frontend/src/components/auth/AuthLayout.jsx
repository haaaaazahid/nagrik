import React from 'react';
import { motion } from 'framer-motion';

const AuthLayout = ({ children, title, subtitle, showGlow = true }) => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card max-w-xl w-full p-8 lg:p-12 border-white/10 relative overflow-hidden group"
      >
        {/* Decorative Top Bar */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent" />
        
        {/* Content */}
        <div className="relative z-10 space-y-8">
          <div className="text-center space-y-2">
            <motion.h2 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl font-black tracking-tighter"
            >
              {title}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-gray-500 font-semibold"
            >
              {subtitle}
            </motion.p>
          </div>

          {children}
        </div>

        {/* Futuristic Glows */}
        {showGlow && (
          <>
            <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-primary/20 blur-[120px] rounded-full group-hover:bg-primary/30 transition-all duration-700" />
            <div className="absolute -top-32 -left-32 w-80 h-80 bg-secondary/10 blur-[120px] rounded-full" />
          </>
        )}
      </motion.div>
    </div>
  );
};

export default AuthLayout;
