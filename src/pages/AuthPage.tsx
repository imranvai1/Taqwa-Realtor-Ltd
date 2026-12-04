import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { AccountType } from '../types/domain';
import { GoldenFlourish } from '../components/ornaments/GoldenFlourish';
import { GoldenHoverButton } from '../components/ornaments/GoldenHoverButton';

interface AuthPageProps {
  initialMode?: 'login' | 'register' | 'forgot';
  onNavigate: (path: string) => void;
}

export function AuthPage({ initialMode = 'login', onNavigate }: AuthPageProps) {
  const {
    firebaseUser,
    signInWithGoogle,
    loginWithEmail,
    registerWithEmail,
    requestPasswordReset,
    sendVerification,
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState<AccountType>('owner');
  const [avatarUrl, setAvatarUrl] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      onNavigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
        onNavigate('/dashboard');
      } else if (mode === 'register') {
        if (fullName.trim().length < 2) {
          throw new Error('Please enter your full name.');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        await registerWithEmail({
          fullName,
          email,
          phone,
          password,
          accountType,
          avatarUrl,
        });
        setNotice(
          'Account created. A verification link has been sent to your email address. Please verify before publishing listings.'
        );
      } else {
        await requestPasswordReset(email);
        setNotice('Password recovery instructions have been dispatched to your email.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      if (msg.includes('operation-not-allowed')) {
        setError(
          'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method). Please use Google Sign-In above, or enable Email/Password in Firebase Console.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  if (firebaseUser) {
    return (
      <div className="min-h-[75vh] bg-[#F8F6F1] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white border border-[#EAE6DE] p-8 space-y-5 text-center">
          <ShieldCheck className="w-10 h-10 text-[#B89552] mx-auto" />
          <h1 className="font-serif text-3xl text-[#242424]">
            Signed In as {firebaseUser.displayName || firebaseUser.email}
          </h1>
          {!firebaseUser.emailVerified && (
            <div className="bg-[#F8F6F1] border border-[#D6B56D] p-4 text-sm text-[#242424] space-y-2">
              <p>
                Your email address is pending verification. Please click the verification link in your inbox.
              </p>
              <button
                type="button"
                onClick={async () => {
                  await sendVerification();
                  setNotice('Verification email resent.');
                }}
                className="underline text-[#B89552] font-medium cursor-pointer"
              >
                Resend Verification Email
              </button>
              {notice && <p className="text-xs text-[#77736C]">{notice}</p>}
            </div>
          )}
          <div className="flex justify-center gap-3 pt-2">
            <GoldenHoverButton variant="primary" onClick={() => onNavigate('/dashboard')}>
              Open My Dashboard
            </GoldenHoverButton>
            <GoldenHoverButton variant="outline" onClick={() => onNavigate('/properties')}>
              Browse Properties
            </GoldenHoverButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] bg-[#F8F6F1] py-14 px-4">
      <div className="max-w-lg mx-auto bg-white border border-[#EAE6DE] p-7 sm:p-10 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-36 mx-auto">
            <GoldenFlourish pattern="classical-arch-crown" active />
          </div>
          <h1 className="font-serif text-3xl font-medium text-[#242424]">
            {mode === 'login'
              ? 'Client & Owner Portal'
              : mode === 'register'
              ? 'Create Taqwa Account'
              : 'Reset Password'}
          </h1>
          <p className="text-sm text-[#77736C]">
            Access saved estates, submit property listings, and manage inquiries.
          </p>
        </div>

        {/* Primary 1-Click Google Sign-In */}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full py-3 px-4 bg-white border border-[#D6B56D] hover:bg-[#F8F6F1] text-sm font-medium text-[#242424] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
        >
          <span>Continue with Google</span>
        </button>

        <div className="relative flex items-center justify-center text-xs text-[#77736C]">
          <span className="bg-white px-3 relative z-10 uppercase tracking-wider">
            Or with Email
          </span>
          <div className="absolute inset-x-0 h-px bg-[#EAE6DE]" />
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 border border-[#EAE6DE] bg-[#F8F6F1] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setNotice('');
            }}
            className={`py-2 text-xs font-medium uppercase tracking-wider cursor-pointer ${
              mode === 'login' ? 'bg-white text-[#242424] shadow-xs' : 'text-[#77736C]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
              setNotice('');
            }}
            className={`py-2 text-xs font-medium uppercase tracking-wider cursor-pointer ${
              mode === 'register' ? 'bg-white text-[#242424] shadow-xs' : 'text-[#77736C]'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="auth-fullname" className="block text-xs text-[#77736C] mb-1">
                  Full Name
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#D6B56D] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="auth-phone" className="block text-xs text-[#77736C] mb-1">
                    Phone Number
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#D6B56D] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="auth-type" className="block text-xs text-[#77736C] mb-1">
                    Account Type
                  </label>
                  <select
                    id="auth-type"
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value as AccountType)}
                    className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2.5 text-sm focus:bg-white focus:border-[#D6B56D] focus:outline-none"
                  >
                    <option value="buyer">Buyer / Visitor</option>
                    <option value="owner">Property Owner</option>
                    <option value="agent">Agent Applicant</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="auth-avatar" className="block text-xs text-[#77736C] mb-1">
                  Profile Image URL (Optional)
                </label>
                <input
                  id="auth-avatar"
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#D6B56D] focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs text-[#77736C] mb-1">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#D6B56D] focus:outline-none"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="auth-password" className="block text-xs text-[#77736C]">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs text-[#B89552] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#D6B56D] focus:outline-none"
              />
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
              {error}
            </p>
          )}

          {notice && (
            <p role="status" className="text-xs text-[#242424] bg-[#F8F6F1] border border-[#D6B56D] p-3">
              {notice}
            </p>
          )}

          <GoldenHoverButton
            type="submit"
            variant="primary"
            disabled={loading}
            className="w-full"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : 'Send Recovery Link'}
          </GoldenHoverButton>
        </form>
      </div>
    </div>
  );
}
