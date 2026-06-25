import React, { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoogleLogin: () => void;
  onMicrosoftLogin?: () => Promise<void>;
  onEmailLogin: (email: string) => Promise<void>;
  onVerifyOtp: (email: string, otp: string) => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, 
  onClose, 
  onGoogleLogin,
  onMicrosoftLogin,
  onEmailLogin,
  onVerifyOtp
}) => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await onEmailLogin(email);
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await onVerifyOtp(email, otp);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleMicrosoftLogin = async () => {
      if (onMicrosoftLogin) {
          try {
              await onMicrosoftLogin();
              onClose();
          } catch (e) {
              console.error(e);
          }
      }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-brand-dark/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal */}
      <div className="relative w-full max-w-[400px] transform overflow-hidden rounded-3xl bg-white p-8 text-left shadow-2xl transition-all">
        
        {/* Close Button */}
        <button 
            onClick={onClose} 
            className="absolute top-4 right-4 rounded-full p-2 text-brand-grey400 hover:bg-brand-grey50 hover:text-brand-dark transition-colors"
        >
            <XMarkIcon className="h-6 w-6" />
        </button>

        {/* Header Section */}
        <div className="flex flex-col items-center text-center mb-8">
            <img src="/logo/logo-noback.png" alt="HearMeNow" className="h-12 w-auto mb-6" />
            <h3 className="font-display text-2xl text-brand-dark">
                {step === 'email' ? 'Welcome Back' : 'Verify Your Email'}
            </h3>
            <p className="mt-2 text-sm text-brand-grey500">
                {step === 'email' 
                    ? 'Sign in to access your dashboard and connect with the community.' 
                    : `We sent a 6-digit code to ${email}`
                }
            </p>
        </div>

        {step === 'email' ? (
          <div className="space-y-4">
            {/* Social Logins */}
            <div className="space-y-3">
                <button
                onClick={onGoogleLogin}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-brand-grey200 bg-white px-4 py-3 text-sm font-semibold text-brand-dark shadow-sm hover:bg-brand-grey50 hover:border-brand-grey300 transition-all focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                    />
                    <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                    />
                    <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                    />
                    <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                    />
                </svg>
                Continue with Google
                </button>

                {onMicrosoftLogin && (
                    <button
                        onClick={handleMicrosoftLogin}
                        className="flex w-full items-center justify-center gap-3 rounded-xl border border-brand-grey200 bg-white px-4 py-3 text-sm font-semibold text-brand-dark shadow-sm hover:bg-brand-grey50 hover:border-brand-grey300 transition-all focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                    >
                        <svg className="h-5 w-5" viewBox="0 0 23 23">
                            <path fill="#f3f3f3" d="M0 0h23v23H0z"/>
                            <path fill="#f35325" d="M1 1h10v10H1z"/>
                            <path fill="#81bc06" d="M12 1h10v10H12z"/>
                            <path fill="#05a6f0" d="M1 12h10v10H1z"/>
                            <path fill="#ffba08" d="M12 12h10v10H12z"/>
                        </svg>
                        Continue with Microsoft
                    </button>
                )}
            </div>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-brand-grey200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-wider font-semibold">
                <span className="bg-white px-3 text-brand-grey400">Or with email</span>
              </div>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="sr-only">
                  Email address
                </label>
                <input
                  type="email"
                  id="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-xl border-brand-grey200 bg-brand-grey50 px-4 py-3 text-brand-dark placeholder-brand-grey400 focus:border-brand-primary focus:bg-white focus:ring-1 focus:ring-brand-primary transition-all"
                  placeholder="name@work-email.com"
                />
              </div>
              {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded-lg text-center">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-brand-primary px-4 py-3 text-sm font-bold text-white shadow-lg shadow-brand-primary/30 hover:bg-brand-secondary hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Sending Code...' : 'Continue with Email'}
              </button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-6">
            <div>
              <label htmlFor="otp" className="sr-only">
                Verification Code
              </label>
              <input
                type="text"
                id="otp"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="block w-full rounded-xl border-brand-grey200 bg-brand-grey50 px-4 py-4 text-center text-3xl font-bold tracking-[0.5em] text-brand-dark placeholder-brand-grey300 focus:border-brand-primary focus:bg-white focus:ring-1 focus:ring-brand-primary transition-all"
                placeholder="000000"
                maxLength={6}
                autoFocus
              />
            </div>

            {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded-lg text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-brand-primary px-4 py-3 text-sm font-bold text-white shadow-lg shadow-brand-primary/30 hover:bg-brand-secondary hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Verifying...' : 'Verify & Sign In'}
            </button>

            <button
                type="button"
                onClick={() => setStep('email')}
                className="w-full text-sm font-semibold text-brand-grey500 hover:text-brand-primary transition-colors"
            >
                Back to Login
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
