import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { auth, googleProvider } from '../services/firebase';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  updateProfile
} from 'firebase/auth';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import socketService from '../services/socket';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const navigate = useNavigate();
  const popupOpen = useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const idToken = await firebaseUser.getIdToken();
          const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/auth/google`, { idToken });

          const userData = {
            ...response.data.user,
            token: response.data.token
          };

          setUser(userData);
          localStorage.setItem('nagrik_token', userData.token);
          axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
          socketService.connect(userData.id);

          if (userData.role === 'admin') {
            navigate('/admin');
          } else {
            navigate('/');
          }

        } catch (error) {
          console.error('Auth sync error:', error);
          setUser(null);
        }
      } else {
        setUser(null);
        localStorage.removeItem('nagrik_token');
        delete axios.defaults.headers.common['Authorization'];
        socketService.disconnect();
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const loginWithGoogle = async () => {
    if (popupOpen.current) return;
    setAuthError(null);
    popupOpen.current = true;
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      if (
        error.code !== 'auth/cancelled-popup-request' &&
        error.code !== 'auth/popup-closed-by-user'
      ) {
        setAuthError(error.message);
        console.error('Google login error:', error);
      }
    } finally {
      popupOpen.current = false;
    }
  };

  const loginWithEmail = async (email, password) => {
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const signupWithEmail = async (email, password, displayName) => {
    setAuthError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName });
      return userCredential.user;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const setupRecaptcha = (containerId) => {
    const recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
      size: 'invisible',
      callback: () => { }
    });
    return recaptchaVerifier;
  };

  const loginWithPhone = async (phoneNumber, verifier) => {
    setAuthError(null);
    try {
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      return confirmationResult;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      socketService.disconnect();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      authError,
      loginWithGoogle,
      loginWithEmail,
      signupWithEmail,
      loginWithPhone,
      setupRecaptcha,
      logout
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};