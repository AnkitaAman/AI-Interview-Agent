import React, { useEffect, useRef, useState } from 'react';
import { BsRobot } from 'react-icons/bs';
import { IoSparkles } from 'react-icons/io5';
import { motion } from 'motion/react';
import { FcGoogle } from 'react-icons/fc';
import { useDispatch } from 'react-redux';
import { setUserData } from '../redux/userSlice.js';
import api from '../utils/api.js';
import { useNavigate } from 'react-router-dom';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const loadGoogleIdentityScript = () =>
  new Promise((resolve, reject) => {
    const existingScript = document.getElementById('google-identity-script');
    if (existingScript) {
      if (window.google?.accounts?.oauth2) {
        resolve();
        return;
      }
      existingScript.addEventListener('load', () => resolve(), { once: true });
      existingScript.addEventListener(
        'error',
        () => reject(new Error('Google Identity Services failed to load.')),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.id = 'google-identity-script';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Google Identity Services failed to load.'));
    document.head.appendChild(script);
  });

function Auth({ isModel = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const codeClientRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const initGoogleClient = async () => {
      if (!GOOGLE_CLIENT_ID) {
        if (isMounted) {
          setAuthError('Missing VITE_GOOGLE_CLIENT_ID in your client environment.');
        }
        return;
      }

      try {
        await loadGoogleIdentityScript();
        if (!isMounted) return;
        if (!window.google?.accounts?.oauth2) {
          setAuthError('Google Identity Services failed to initialize.');
          return;
        }

        codeClientRef.current = window.google.accounts.oauth2.initCodeClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'openid email profile',
          ux_mode: 'popup',
          callback: async (codeResponse) => {
            if (!isMounted) return;
            if (codeResponse.error) {
              setAuthError(
                codeResponse.error === 'popup_closed_by_user'
                  ? 'Google sign-in was closed. Please try again.'
                  : 'Google sign-in failed. Please try again.',
              );
              setIsSigningIn(false);
              return;
            }

            const { code } = codeResponse;
            if (!code) {
              setAuthError('Google sign-in failed. Please try again.');
              setIsSigningIn(false);
              return;
            }

            try {
              const result = await api.post('/api/auth/google', {
                code,
                redirectUri: window.location.origin,
              });
              const token = result?.data?.token;
              const currentUser = result?.data?.user;

              if (token) {
                localStorage.setItem('token', token);
              }
              dispatch(setUserData(currentUser || null));
              navigate('/');
            } catch (error) {
              console.error('Google login failed:', error);
              setAuthError(
                error?.response?.data?.message ||
                  error.message ||
                  'Google login failed. Please try again.',
              );
              dispatch(setUserData(null));
            } finally {
              setIsSigningIn(false);
            }
          },
        });
      } catch (error) {
        if (isMounted) {
          setAuthError(error.message || 'Google Identity Services failed to load.');
        }
      }
    };

    initGoogleClient();

    return () => {
      isMounted = false;
    };
  }, [dispatch, navigate]);

  const handleGoogleAuth = async () => {
    if (isSigningIn) return;
    if (!codeClientRef.current) {
      setAuthError('Google sign-in is not ready yet. Please try again.');
      return;
    }

    try {
      setIsSigningIn(true);
      setAuthError('');
      codeClientRef.current.requestCode();
    } catch (error) {
      console.error('Google login failed:', error);
      setAuthError(error.message || 'Google login failed. Please try again.');
      setIsSigningIn(false);
      dispatch(setUserData(null));
    }
  };

  return (
    <div
      className={`
    w-full
    ${isModel ? 'py-4' : 'min-h-screen bg-[#f3f3f3] flex items-center justify-center px-6 py-20 '}
    `}
    >
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.05 }}
        className={`
w-full
${isModel ? 'max-w-md p-8 rounded-3xl' : 'max-w-lg p-12 rounded-[32px]'}
bg-white shadow-2xl border border-gray-200
`}
      >
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="bg-black text-white p-2 rounded-lg">
            <BsRobot size={18} />
          </div>
          <h2 className="font-semibold text-lg">InterviewIQ.Ai</h2>
        </div>

        <h1 className="text-2xl md:text-3xl font-semibold text-center leading-snug mb-4">
          Continue with{' '}
          <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full inline-flex items-center gap-2">
            <IoSparkles size={16} />
            AI Smart Interview
          </span>
        </h1>

        <p className="text-gray-500 text-center text-sm md:text-base leading-relaxed mb-8">
          Sign in to start AI-powered mock interviews, track your progress, and unlock detailed
          performance insights.
        </p>

        <motion.button
          onClick={handleGoogleAuth}
          disabled={isSigningIn}
          whileHover={{ opacity: 0.9, scale: 1.03 }}
          whileTap={{ opacity: 1, scale: 0.9 }}
          className="w-full flex items-center justify-center gap-3 py-3 bg-black text-white rounded-full shadow-md disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FcGoogle size={20} />
          {isSigningIn ? 'Signing in...' : 'Continue with Google'}
        </motion.button>

        {authError && (
          <p className="mt-4 text-center text-sm leading-relaxed text-red-600">{authError}</p>
        )}
      </motion.div>
    </div>
  );
}

export default Auth;
