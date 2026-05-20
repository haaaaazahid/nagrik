import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, ShieldCheck, ArrowRight, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const PhoneAuth = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState('phone'); // 'phone' or 'otp'
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { loginWithPhone, setupRecaptcha, authError } = useAuth();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const verifier = setupRecaptcha('recaptcha-container');
      const result = await loginWithPhone(phoneNumber, verifier);
      setConfirmationResult(result);
      setStep('otp');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const code = otp.join('');
      await confirmationResult.confirm(code);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  const inputClasses = "w-full bg-white/5 border border-white/10 rounded-xl px-12 py-4 text-white focus:outline-none focus:border-secondary/50 focus:ring-1 focus:ring-secondary/50 transition-all placeholder:text-gray-600 font-black tracking-widest";

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {step === 'phone' ? (
          <motion.form
            key="phone-step"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onSubmit={handleSendOTP}
            className="space-y-6"
          >
            <div className="relative group">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-secondary transition-colors" size={20} />
              <input
                type="tel"
                required
                placeholder="+1 234 567 8900"
                className={inputClasses}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>
            
            <div id="recaptcha-container"></div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-secondary py-4 rounded-2xl flex items-center justify-center gap-3 group relative overflow-hidden"
            >
              <span className="relative z-10 font-black tracking-widest uppercase">
                {loading ? 'Sending Code...' : 'Send OTP'}
              </span>
              <ArrowRight className="relative z-10 group-hover:translate-x-1 transition-transform" size={20} />
            </button>
          </motion.form>
        ) : (
          <motion.form
            key="otp-step"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            onSubmit={handleVerifyOTP}
            className="space-y-8"
          >
            <div className="flex justify-between gap-2">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  id={`otp-${i}`}
                  type="text"
                  maxLength={1}
                  className="w-12 h-14 bg-white/5 border border-white/10 rounded-xl text-center text-xl font-black focus:border-secondary focus:ring-1 focus:ring-secondary transition-all"
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !digit && i > 0) {
                      document.getElementById(`otp-${i - 1}`).focus();
                    }
                  }}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-secondary text-white py-4 rounded-2xl font-black tracking-widest uppercase flex items-center justify-center gap-3 hover:bg-secondary/80 transition-colors"
            >
              <ShieldCheck size={20} />
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </button>

            <div className="flex justify-center gap-4">
              <button 
                type="button" 
                onClick={() => setStep('phone')}
                className="text-xs text-gray-500 hover:text-white font-bold transition-colors uppercase tracking-widest flex items-center gap-1"
              >
                <RefreshCw size={12} /> Edit Number
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {authError && (
        <p className="text-xs text-red-500 font-bold text-center uppercase tracking-tighter">{authError}</p>
      )}
    </div>
  );
};

export default PhoneAuth;
