import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarCheck2,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  Sparkles,
  Store,
  User,
} from 'lucide-react';
import { BrandCrest } from './BrandMark';

export interface AuthSessionPayload {
  ownerName: string;
  ownerEmail: string;
  ownerPhone?: string;
  salonName?: string;
  rememberMe: boolean;
}

interface AuthGateProps {
  defaultSalonName: string;
  defaultOwnerName: string;
  defaultOwnerEmail: string;
  onLogin: (session: AuthSessionPayload) => void;
}

export function AuthGate({
  defaultSalonName,
  defaultOwnerName,
  defaultOwnerEmail,
  onLogin,
}: AuthGateProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  // Sign In state (prefilled with requested demo credentials)
  const [email, setEmail] = useState('parasharam1604@gmail.com');
  const [password, setPassword] = useState('Parasharam@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [signInError, setSignInError] = useState<string | null>(null);

  // Sign Up state
  const [fullName, setFullName] = useState('Parasharam');
  const [salonName, setSalonName] = useState(defaultSalonName);
  const [signUpEmail, setSignUpEmail] = useState('parasharam1604@gmail.com');
  const [signUpPhone, setSignUpPhone] = useState('9820100000');
  const [signUpPassword, setSignUpPassword] = useState('Parasharam@123');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [signUpError, setSignUpError] = useState<string | null>(null);

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError(null);
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setSignInError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setSignInError('Please enter your password.');
      return;
    }

    if (trimmedEmail === 'parasharam1604@gmail.com' && password === 'Parasharam@123') {
      onLogin({
        ownerName: 'Parasharam',
        ownerEmail: 'parasharam1604@gmail.com',
        ownerPhone: '9820100000',
        salonName: defaultSalonName,
        rememberMe,
      });
      return;
    }

    setSignInError('Invalid email or password. Use parasharam1604@gmail.com / Parasharam@123');
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError(null);
    const trimmedName = fullName.trim() || 'Parasharam';
    const trimmedSalon = salonName.trim();
    const trimmedEmail = signUpEmail.trim().toLowerCase();
    const trimmedPhone = signUpPhone.trim();

    if (!trimmedEmail || !signUpPassword) {
      setSignUpError('Please enter email and password.');
      return;
    }

    onLogin({
      ownerName: trimmedName.includes('Parasharam') ? 'Parasharam' : trimmedName,
      ownerEmail: trimmedEmail,
      ownerPhone: trimmedPhone,
      salonName: trimmedSalon,
      rememberMe: true,
    });
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8F7F4] dark:bg-[#111010] text-stone-900 dark:text-[#F5F5F4]">
      {/* Left Panel (Desktop): Brand Showcase */}
      <section
        aria-label="The Glaamm Room brand showcase"
        className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-[#1A1614] text-[#F5F2EC] p-12 xl:p-16 flex-col justify-between"
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
          viewBox="0 0 800 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle cx="660" cy="180" r="240" stroke="#C7A163" strokeWidth="0.75" />
          <circle cx="660" cy="180" r="175" stroke="#C7A163" strokeWidth="0.6" strokeDasharray="4 6" />
          <path d="M80 780 L380 480 L680 780" stroke="#C7A163" strokeWidth="0.75" />
          <rect
            x="490"
            y="520"
            width="220"
            height="220"
            transform="rotate(45 600 630)"
            stroke="#C7A163"
            strokeWidth="0.7"
          />
          <line x1="64" y1="0" x2="64" y2="900" stroke="#C7A163" strokeWidth="0.5" opacity="0.4" />
        </svg>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-32 h-[420px] w-[420px] rounded-full bg-[#6B1D2F]/25 blur-3xl"
        />

        <div className="relative z-10 flex items-center gap-3.5">
          <BrandCrest size={42} />
          <div>
            <div className="font-serif-brand text-2xl font-semibold tracking-tight text-[#FAF6EE]">
              {defaultSalonName}
            </div>
            <div className="text-xs text-[#B8AEA3] tracking-wide">
              Luxury Salon &amp; Studio Management
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-xl space-y-6 my-auto py-12">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#D9B679]">
            Owner Operations Portal
          </p>
          <h1 className="font-serif-brand text-4xl xl:text-[50px] leading-[1.1] font-medium text-[#FAF6EE] [text-wrap:balance]">
            Calm precision for every chair, client, and checkout.
          </h1>
          <p className="text-[15px] leading-relaxed text-[#C2B9AF] max-w-md">
            Coordinate front-desk appointments, instant POS billing, inventory stock levels, and loyal client relationships from one refined workspace.
          </p>

          <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/10">
            <div className="space-y-1.5 pt-2">
              <CalendarCheck2 className="h-4 w-4 text-[#D9B679]" />
              <div className="text-xs font-semibold text-[#FAF6EE]">Front-Desk Flow</div>
              <p className="text-xs text-[#A39A90] leading-relaxed">
                Live chair occupancy and 1-click appointment billing.
              </p>
            </div>
            <div className="space-y-1.5 pt-2">
              <CreditCard className="h-4 w-4 text-[#D9B679]" />
              <div className="text-xs font-semibold text-[#FAF6EE]">Integrated POS</div>
              <p className="text-xs text-[#A39A90] leading-relaxed">
                Services, retail stock, GST, and staff incentives synced.
              </p>
            </div>
            <div className="space-y-1.5 pt-2">
              <Sparkles className="h-4 w-4 text-[#D9B679]" />
              <div className="text-xs font-semibold text-[#FAF6EE]">Client Memory</div>
              <p className="text-xs text-[#A39A90] leading-relaxed">
                Visit history, stylist preferences, and WhatsApp outreach.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-[#8E857B] border-t border-white/10 pt-6">
          <span>{defaultSalonName}</span>
          <span>Studio Administration · Private Workspace</span>
        </div>
      </section>

      {/* Right Panel: Auth Card */}
      <section className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center items-center px-4 py-8 sm:px-10 sm:py-10">
        <div className="w-full max-w-[440px] space-y-6">
          <div className="lg:hidden flex items-center justify-center gap-3">
            <BrandCrest size={36} />
            <span className="font-serif-brand text-2xl font-semibold text-stone-900 dark:text-[#F5F5F4]">
              {defaultSalonName}
            </span>
          </div>

          <div className="bg-white dark:bg-[#171514] border border-[#EAE6DF] dark:border-[#292524] rounded-2xl shadow-[0_2px_6px_rgba(24,20,16,0.03),0_16px_40px_rgba(24,20,16,0.06)] p-5 sm:p-9 space-y-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-display font-semibold tracking-tight text-stone-900 dark:text-[#F5F5F4]">
                  {mode === 'signin' ? 'Welcome back' : 'Set up your owner portal'}
                </h2>
                <p className="mt-1 text-xs text-stone-500 dark:text-[#A19B95]">
                  {mode === 'signin'
                    ? 'Sign in with demo credentials.'
                    : 'Create account for Parasharam.'}
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Authentication mode"
                className="grid grid-cols-2 p-1 rounded-xl bg-[#F8F7F4] dark:bg-[#221F1D] border border-[#EAE6DF] dark:border-[#322E2B]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => {
                    setMode('signin');
                    setSignUpError(null);
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                    mode === 'signin'
                      ? 'bg-white dark:bg-[#171514] text-stone-900 dark:text-[#F5F5F4] shadow-xs'
                      : 'text-stone-500 hover:text-stone-900 dark:text-[#A19B95] dark:hover:text-[#F5F5F4]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => {
                    setMode('signup');
                    setSignInError(null);
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                    mode === 'signup'
                      ? 'bg-white dark:bg-[#171514] text-stone-900 dark:text-[#F5F5F4] shadow-xs'
                      : 'text-stone-500 hover:text-stone-900 dark:text-[#A19B95] dark:hover:text-[#F5F5F4]'
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </div>

            {mode === 'signin' ? (
              <form onSubmit={handleSignInSubmit} className="space-y-4">
                <div className="p-3 rounded-lg bg-[#FAF7F2] dark:bg-[#201D1A] border border-[#EAE6DF] dark:border-[#342F2D] text-xs text-stone-700 dark:text-[#D5CEC7] space-y-1">
                  <div className="font-semibold text-stone-900 dark:text-[#F5F5F4]">Demo Credentials:</div>
                  <div>Email: <code className="font-mono text-[#6B1D2F] dark:text-[#D9B679]">parasharam1604@gmail.com</code></div>
                  <div>Password: <code className="font-mono text-[#6B1D2F] dark:text-[#D9B679]">Parasharam@123</code></div>
                </div>

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-medium text-stone-700 dark:text-[#D5CEC7] mb-1.5"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="parasharam1604@gmail.com"
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg bg-[#F8F7F4] dark:bg-[#1D1B1A] border border-[#EAE6DF] dark:border-[#342F2D] text-stone-900 dark:text-[#F5F5F4] placeholder:text-stone-400 focus:outline-none focus:bg-white dark:focus:bg-[#171514] focus:border-[#6B1D2F] dark:focus:border-[#D9B679] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-stone-700 dark:text-[#D5CEC7] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-9 pr-10 py-2.5 text-sm rounded-lg bg-[#F8F7F4] dark:bg-[#1D1B1A] border border-[#EAE6DF] dark:border-[#342F2D] text-stone-900 dark:text-[#F5F5F4] placeholder:text-stone-400 focus:outline-none focus:bg-white dark:focus:bg-[#171514] focus:border-[#6B1D2F] dark:focus:border-[#D9B679] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-[#F5F5F4]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <label className="inline-flex items-center gap-2 text-xs text-stone-600 dark:text-[#B8B1AA] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-stone-300 text-[#6B1D2F] focus:ring-[#6B1D2F]"
                    />
                    <span>Remember me</span>
                  </label>
                </div>

                {signInError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300"
                  >
                    {signInError}
                  </div>
                )}

                <div className="space-y-2.5 pt-1">
                  <button
                    type="submit"
                    className="w-full min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#6B1D2F] hover:bg-[#571625] text-white transition-colors shadow-xs"
                  >
                    <span>Sign In to Portal</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-medium text-stone-700 dark:text-[#D5CEC7] mb-1"
                  >
                    Owner Name *
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signup-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Parasharam"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-[#F8F7F4] dark:bg-[#1D1B1A] border border-[#EAE6DF] dark:border-[#342F2D] text-stone-900 dark:text-[#F5F5F4] placeholder:text-stone-400 focus:outline-none focus:bg-white dark:focus:bg-[#171514] focus:border-[#6B1D2F] dark:focus:border-[#D9B679]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-salon"
                    className="block text-xs font-medium text-stone-700 dark:text-[#D5CEC7] mb-1"
                  >
                    Salon / Branch Name *
                  </label>
                  <div className="relative">
                    <Store className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signup-salon"
                      type="text"
                      required
                      value={salonName}
                      onChange={(e) => setSalonName(e.target.value)}
                      placeholder="The Glaamm Room"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-[#F8F7F4] dark:bg-[#1D1B1A] border border-[#EAE6DF] dark:border-[#342F2D] text-stone-900 dark:text-[#F5F5F4] placeholder:text-stone-400 focus:outline-none focus:bg-white dark:focus:bg-[#171514] focus:border-[#6B1D2F] dark:focus:border-[#D9B679]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-xs font-medium text-stone-700 dark:text-[#D5CEC7] mb-1"
                    >
                      Email *
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="signup-email"
                        type="email"
                        required
                        value={signUpEmail}
                        onChange={(e) => setSignUpEmail(e.target.value)}
                        placeholder="parasharam1604@gmail.com"
                        className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-[#F8F7F4] dark:bg-[#1D1B1A] border border-[#EAE6DF] dark:border-[#342F2D] text-stone-900 dark:text-[#F5F5F4] placeholder:text-stone-400 focus:outline-none focus:bg-white dark:focus:bg-[#171514] focus:border-[#6B1D2F] dark:focus:border-[#D9B679]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-phone"
                      className="block text-xs font-medium text-stone-700 dark:text-[#D5CEC7] mb-1"
                    >
                      Phone *
                    </label>
                    <div className="relative">
                      <Phone className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="signup-phone"
                        type="tel"
                        required
                        value={signUpPhone}
                        onChange={(e) => setSignUpPhone(e.target.value)}
                        placeholder="98201 00000"
                        className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-[#F8F7F4] dark:bg-[#1D1B1A] border border-[#EAE6DF] dark:border-[#342F2D] text-stone-900 dark:text-[#F5F5F4] placeholder:text-stone-400 focus:outline-none focus:bg-white dark:focus:bg-[#171514] focus:border-[#6B1D2F] dark:focus:border-[#D9B679] font-mono-tabular"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-password"
                    className="block text-xs font-medium text-stone-700 dark:text-[#D5CEC7] mb-1"
                  >
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signup-password"
                      type={showSignUpPassword ? 'text' : 'password'}
                      required
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      placeholder="Parasharam@123"
                      className="w-full pl-9 pr-10 py-2 text-sm rounded-lg bg-[#F8F7F4] dark:bg-[#1D1B1A] border border-[#EAE6DF] dark:border-[#342F2D] text-stone-900 dark:text-[#F5F5F4] placeholder:text-stone-400 focus:outline-none focus:bg-white dark:focus:bg-[#171514] focus:border-[#6B1D2F] dark:focus:border-[#D9B679]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignUpPassword((v) => !v)}
                      aria-label={showSignUpPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-[#F5F5F4]"
                    >
                      {showSignUpPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {signUpError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300"
                  >
                    {signUpError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#6B1D2F] hover:bg-[#571625] text-white transition-colors shadow-xs mt-1"
                >
                  <span>Create Account & Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
