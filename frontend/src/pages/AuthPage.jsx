import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, AlertCircle, Building2, UserCheck, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function AuthPage({ adminPortal = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, login, register } = useAuth();
  const { addToast } = useToast();

  const [mode, setMode] = useState(location.pathname === '/register' && !adminPortal ? 'register' : 'login');
  const [role, setRole] = useState('veteran');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    branch: 'Indian Army',
    rank: '',
    tradeMos: '',
    companyName: '',
    industry: 'Logistics & Supply Chain',
    location: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(location.pathname === '/register' && !adminPortal ? 'register' : 'login');
    setError('');
  }, [location.pathname, adminPortal]);

  useEffect(() => {
    if (user) {
      const dest = user.role === 'admin' ? '/admin' : user.role === 'employer' ? '/employer' : '/veteran';
      navigate(dest, { replace: true });
    }
  }, [user, navigate]);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const fillDemo = (demoRole) => {
    setMode('login');
    setError('');
    if (demoRole === 'admin') {
      setField('email', 'admin@veersetu.demo');
      setField('password', 'Admin@VeerSetu2026');
    } else if (demoRole === 'employer') {
      setField('email', 'employer@veersetu.demo');
      setField('password', 'VeerSetu@123');
    } else {
      setField('email', 'veteran@veersetu.demo');
      setField('password', 'VeerSetu@123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'register') {
      if (form.name.trim().length < 2) {
        setError('Full name is required (at least 2 characters).');
        return;
      }
      if (role === 'employer' && form.companyName.trim().length < 2) {
        setError('Company name is required for employer registration.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const data =
        mode === 'login'
          ? await login({ email: form.email.trim(), password: form.password })
          : await register({
              ...form,
              name: form.name.trim(),
              email: form.email.trim(),
              role,
            });
      addToast(`Welcome, ${data.user.name}!`, 'success');
      const dest = data.user.role === 'admin' ? '/admin' : data.user.role === 'employer' ? '/employer' : '/veteran';
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-10 bg-slate-100">
      <div className="max-w-4xl w-full bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid md:grid-cols-12">
        <div className="md:col-span-5 bg-gradient-to-br from-slate-950 via-blue-950 to-lime-950 text-white p-7 flex flex-col justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 mb-4">
              {adminPortal ? <Lock className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
              {adminPortal ? 'Restricted Admin Console' : 'VeerSetu Identity Access'}
            </div>
            <h1 className="text-2xl font-extrabold leading-snug">
              {adminPortal ? 'Platform Governance Login' : 'Veteran & Employer Portal Access'}
            </h1>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              {adminPortal
                ? 'Authorized verification of Ex-Servicemen records, employer approvals, and training/job reference data.'
                : 'Privacy-first career transition portal with AES-256-GCM encrypted service documents and official NCVET/DGR references.'}
            </p>
          </div>

          <div className="space-y-2.5 bg-slate-900/70 p-4 rounded-2xl border border-white/10">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Clearly Labeled Demo Accounts
            </p>
            {adminPortal ? (
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="w-full text-left px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs cursor-pointer"
              >
                <div className="font-bold text-white">Demo Admin Account (Demo account)</div>
                <div className="text-slate-300">admin@veersetu.demo</div>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => fillDemo('veteran')}
                  className="w-full text-left px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs cursor-pointer"
                >
                  <div className="font-bold text-white">Demo Veteran Account (Demo account)</div>
                  <div className="text-slate-300">veteran@veersetu.demo</div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('employer')}
                  className="w-full text-left px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs cursor-pointer"
                >
                  <div className="font-bold text-white">Demo Employer Account (Demo account)</div>
                  <div className="text-slate-300">employer@veersetu.demo</div>
                </button>
                <Link to="/admin/login" className="block text-[11px] text-amber-300 hover:underline pt-1">
                  Go to separate Admin Login →
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="md:col-span-7 p-7 sm:p-8">
          {!adminPortal && (
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); }}
                className={`py-2 rounded-lg text-sm font-bold cursor-pointer ${
                  mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(''); }}
                className={`py-2 rounded-lg text-sm font-bold cursor-pointer ${
                  mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Register Account
              </button>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && !adminPortal && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRole('veteran')}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      role === 'veteran'
                        ? 'border-amber-500 bg-amber-50 text-slate-900'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <UserCheck className="w-4 h-4 mb-1 text-lime-900" />
                    <div className="text-xs font-bold">Ex-Serviceman / Veteran</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('employer')}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      role === 'employer'
                        ? 'border-amber-500 bg-amber-50 text-slate-900'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Building2 className="w-4 h-4 mb-1 text-blue-900" />
                    <div className="text-xs font-bold">Employer / Recruiter</div>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setField('name', e.target.value)}
                    placeholder="Enter full name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setField('password', e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && role === 'veteran' && !adminPortal && (
              <div className="grid sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Service Branch</label>
                  <select
                    value={form.branch}
                    onChange={(e) => setField('branch', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    <option value="Indian Army">Indian Army</option>
                    <option value="Indian Navy">Indian Navy</option>
                    <option value="Indian Air Force">Indian Air Force</option>
                    <option value="Territorial Army / Other ESM">Territorial Army / Other ESM</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Rank / Trade (Optional)</label>
                  <input
                    type="text"
                    value={form.tradeMos}
                    onChange={(e) => setField('tradeMos', e.target.value)}
                    placeholder="e.g. Havildar / EME Fitter"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  />
                </div>
              </div>
            )}

            {mode === 'register' && role === 'employer' && !adminPortal && (
              <div className="space-y-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Company / Organization Name</label>
                  <input
                    type="text"
                    value={form.companyName}
                    onChange={(e) => setField('companyName', e.target.value)}
                    placeholder="Organization legal name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={form.industry}
                    onChange={(e) => setField('industry', e.target.value)}
                    placeholder="Industry"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setField('location', e.target.value)}
                    placeholder="City / HQ Location"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-slate-950 hover:bg-blue-950 text-white font-bold text-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
