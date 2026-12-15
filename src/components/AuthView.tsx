import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldAlert,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { hasMeaningfulLearningData, LEGACY_STORAGE_KEY, loadLocalStateByKey } from '../services/storage';

type AuthTab = 'login' | 'register' | 'reset';

export const AuthView: React.FC = () => {
  const {
    isConfigured,
    passwordRecoveryMode,
    signIn,
    signUp,
    requestPasswordReset,
    updatePassword,
    enterGuestMode,
  } = useAuth();

  const [tab, setTab] = useState<AuthTab>('login');
  const [learnerName, setLearnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const hasExistingLocalProgress = hasMeaningfulLearningData(loadLocalStateByKey(LEGACY_STORAGE_KEY));

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!validateEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const res = await signIn(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Unable to sign in. Please verify your email and password.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!learnerName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!validateEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await signUp(email, password, learnerName);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? 'Registration failed. Please try again.');
      return;
    }

    if (res.needsEmailConfirmation) {
      setSuccessMsg(
        'Account created! Check your inbox for the verification link, then return here to sign in.'
      );
      setPassword('');
      setConfirmPassword('');
    }
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!validateEmail(email)) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }

    setSubmitting(true);
    const res = await requestPasswordReset(email);
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Could not send password reset email.');
      return;
    }
    setSuccessMsg('Password reset link sent! Check your email inbox.');
  };

  const handlePasswordRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (password.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await updatePassword(password);
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Failed to update password.');
    } else {
      setSuccessMsg('Password updated successfully.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2E9] text-[#30332E] py-8 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-4xl grid lg:grid-cols-12 border border-[#203C32]/20 bg-[#FAF8F2]">
        {/* Left Editorial Column (5 cols) */}
        <div className="lg:col-span-5 bg-[#203C32] text-[#F5F2E9] p-7 sm:p-9 flex flex-col justify-between">
          <div>
            <div className="font-mono-tabular text-[10px] uppercase tracking-[0.22em] text-[#A5B49A] font-semibold">
              PERSONAL LEARNING STUDIO
            </div>
            <h1 className="font-editorial text-4xl mt-2">LLP</h1>
            <p className="text-sm text-[#E7E1D5] mt-1">
              Learn Like Pro · Small Steps. Strong Concepts.
            </p>

            <div className="mt-8 space-y-3 text-xs text-[#E7E1D5]/85 leading-relaxed border-t border-[#F5F2E9]/15 pt-6">
              <p>
                Your personal space to learn, practice, revise and track your progress.
              </p>
              <p>• Exam Preparation: GATE 2028 (CSE) structured 52-week roadmap</p>
              <p>• Placement Preparation: Python + DSA 5-month coding journey</p>
              <p>• Independent track progress synced securely per user</p>
            </div>
          </div>

          {hasExistingLocalProgress && (
            <div className="mt-6 p-3.5 bg-[#F5F2E9]/10 border border-[#A5B49A]/35 text-xs text-[#E7E1D5]">
              <strong className="text-[#A5B49A] block mb-1">Existing Local Progress Detected</strong>
              Your browser holds saved local study data. Once you sign in, LLP will safely offer to merge it into your personal account without deleting anything.
            </div>
          )}
        </div>

        {/* Right Authentication Form Column (7 cols) */}
        <div className="lg:col-span-7 p-7 sm:p-9 space-y-6">
          {!isConfigured && (
            <div className="p-4 bg-[#BC7356]/12 border border-[#BC7356]/45 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-[#BC7356] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base font-semibold text-[#203C32]">
                    Supabase Credentials Required for Cloud Accounts
                  </h2>
                  <p className="text-xs text-[#30332E]/85 mt-1 leading-relaxed">
                    Real user registration, login, and cross-browser persistence require a configured Supabase project. To enable accounts:
                  </p>
                </div>
              </div>
              <ol className="list-decimal list-inside text-xs text-[#30332E]/90 space-y-1 pl-1 font-mono-tabular">
                <li>Create a free project at supabase.com.</li>
                <li>Run <code className="bg-[#E7E1D5] px-1">supabase/schema.sql</code> in the SQL Editor.</li>
                <li>Copy <code className="bg-[#E7E1D5] px-1">.env.example</code> to <code className="bg-[#E7E1D5] px-1">.env.local</code> and set <code className="bg-[#E7E1D5] px-1">VITE_SUPABASE_URL</code> &amp; <code className="bg-[#E7E1D5] px-1">VITE_SUPABASE_ANON_KEY</code>.</li>
                <li>Restart the dev server (<code className="bg-[#E7E1D5] px-1">npm run dev</code>).</li>
              </ol>
            </div>
          )}

          {passwordRecoveryMode ? (
            <form onSubmit={handlePasswordRecoverySubmit} className="space-y-4">
              <div className="flex items-center gap-2 text-[#203C32]">
                <KeyRound className="w-5 h-5" />
                <h2 className="text-2xl">Set New Password</h2>
              </div>
              <p className="text-xs text-[#30332E]/75">
                Enter a new password (at least 8 characters) for your LLP account.
              </p>

              {errorMsg && (
                <div className="p-3 bg-[#BC7356]/15 border border-[#BC7356] text-xs text-[#30332E] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#BC7356] shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
              {successMsg && (
                <div className="p-3 bg-[#A5B49A]/25 border border-[#203C32]/30 text-xs text-[#203C32] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#30332E]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2.5 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#30332E]/55 hover:text-[#203C32]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                  Confirm New Password
                </label>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Update Password
              </button>
            </form>
          ) : (
            <>
              {/* Tabs */}
              <div className="flex border-b border-[#30332E]/15 gap-6">
                <button
                  type="button"
                  onClick={() => switchTab('login')}
                  className={`pb-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors ${
                    tab === 'login'
                      ? 'border-[#203C32] text-[#203C32]'
                      : 'border-transparent text-[#30332E]/60 hover:text-[#203C32]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('register')}
                  className={`pb-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors ${
                    tab === 'register'
                      ? 'border-[#203C32] text-[#203C32]'
                      : 'border-transparent text-[#30332E]/60 hover:text-[#203C32]'
                  }`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('reset')}
                  className={`pb-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors ${
                    tab === 'reset'
                      ? 'border-[#203C32] text-[#203C32]'
                      : 'border-transparent text-[#30332E]/60 hover:text-[#203C32]'
                  }`}
                >
                  Reset Password
                </button>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 bg-[#BC7356]/15 border border-[#BC7356] text-xs text-[#30332E] flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-[#BC7356] shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="p-3 bg-[#A5B49A]/25 border border-[#203C32]/30 text-xs text-[#203C32] flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {tab === 'login' && (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-[11px] font-semibold uppercase tracking-wider mb-1"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#30332E]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-9 pr-3 py-2.5 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-[11px] font-semibold uppercase tracking-wider mb-1"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#30332E]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-9 pr-10 py-2.5 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#30332E]/55 hover:text-[#203C32]"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !isConfigured}
                    className="w-full py-2.5 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#182E26] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Signing In...' : 'Sign In to Study Studio'}
                  </button>
                </form>
              )}

              {tab === 'register' && (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label
                      htmlFor="reg-name"
                      className="block text-[11px] font-semibold uppercase tracking-wider mb-1"
                    >
                      Full Name / Aspirant Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#30332E]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="reg-name"
                        type="text"
                        autoComplete="name"
                        value={learnerName}
                        onChange={(e) => setLearnerName(e.target.value)}
                        placeholder="Sidharth"
                        className="w-full pl-9 pr-3 py-2.5 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-email"
                      className="block text-[11px] font-semibold uppercase tracking-wider mb-1"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#30332E]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="reg-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-9 pr-3 py-2.5 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="reg-password"
                        className="block text-[11px] font-semibold uppercase tracking-wider mb-1"
                      >
                        Password (8+ chars)
                      </label>
                      <div className="relative">
                        <input
                          id="reg-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Create password"
                          className="w-full px-3 pr-9 py-2.5 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#30332E]/55"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="reg-confirm"
                        className="block text-[11px] font-semibold uppercase tracking-wider mb-1"
                      >
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          id="reg-confirm"
                          type={showConfirmPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Confirm password"
                          className="w-full px-3 pr-9 py-2.5 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((v) => !v)}
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#30332E]/55"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !isConfigured}
                    className="w-full py-2.5 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#182E26] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Creating Account...' : 'Create LLP Account'}
                  </button>
                </form>
              )}

              {tab === 'reset' && (
                <form onSubmit={handleResetRequest} className="space-y-4">
                  <p className="text-xs text-[#30332E]/80 leading-relaxed">
                    Enter your account email and Supabase will send you a secure password recovery link.
                  </p>
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="block text-[11px] font-semibold uppercase tracking-wider mb-1"
                    >
                      Registered Email
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2.5 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting || !isConfigured}
                    className="w-full py-2.5 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Send Password Reset Email
                  </button>
                </form>
              )}
            </>
          )}

          {/* Honest Local Offline Option */}
          <div className="pt-4 border-t border-[#30332E]/12 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-[#30332E]/70">
              {isConfigured
                ? 'Want to browse locally first?'
                : 'Using locally on this browser until Supabase is connected?'}
            </span>
            <button
              type="button"
              onClick={enterGuestMode}
              className="text-xs font-semibold text-[#203C32] underline underline-offset-4 hover:text-[#BC7356]"
            >
              Continue in Offline Local Mode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
