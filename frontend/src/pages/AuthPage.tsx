import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowRight, Sparkles, UserCheck } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Logo } from '../components/Logo';
import type { College, Student } from '../types';

export const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [colleges, setColleges] = useState<College[]>([]);
  const [demoAccounts, setDemoAccounts] = useState<Student[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    collegeId: 1,
    department: 'Computer Science',
    yearOfStudy: '3rd Year',
  });

  const { login, register, demoLogin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api.getColleges().then((list) => {
      setColleges(list);
      if (list[0]) setForm((f) => ({ ...f, collegeId: list[0].id }));
    }).catch(() => {});
    api.getDemoAccounts().then(setDemoAccounts).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast('Signed in successfully!');
      } else {
        if (!form.name.trim()) throw new Error('Please enter your full name.');
        await register(form);
        toast('Account created! Welcome to CampusBites (+25 starter pts).');
      }
      navigate('/dashboard');
    } catch (err: any) {
      toast(err.message || 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async (email: string, name: string) => {
    setSubmitting(true);
    try {
      await demoLogin(email);
      toast(`Logged in as ${name} (Demo Auth)`);
      navigate(email.startsWith('admin') ? '/admin' : '/dashboard');
    } catch (err: any) {
      toast(err.message || 'Demo login failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-warm">
      <header className="border-b border-[#EAE6E0] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/"><Logo /></Link>
          <Link to="/" className="text-sm font-semibold text-charcoal-600 hover:text-brand-600">← Back to Home</Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12">
        {/* Form */}
        <div className="card p-6 sm:p-8 lg:col-span-7">
          <div className="flex rounded-xl bg-surface-warm p-1">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 rounded-lg py-2 text-sm font-bold transition ${
                mode === 'login' ? 'bg-white text-charcoal-900 shadow-sm' : 'text-charcoal-500 hover:text-charcoal-800'
              }`}
            >
              Student Login
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 rounded-lg py-2 text-sm font-bold transition ${
                mode === 'register' ? 'bg-white text-charcoal-900 shadow-sm' : 'text-charcoal-500 hover:text-charcoal-800'
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="mt-6 text-2xl font-extrabold text-charcoal-900">
            {mode === 'login' ? 'Welcome back, foodie!' : 'Join your campus squad'}
          </h1>
          <p className="mt-1 text-sm text-charcoal-500">
            {mode === 'login'
              ? 'Sign in with your email and password, or use instant Demo Auth on the right.'
              : 'Standard registration uses BCrypt password hashing + signed JWT tokens.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Ananya Krishnan"
                  className="input-field"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">College Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@college.edu"
                className="input-field"
              />
            </div>

            {mode === 'register' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">College Name</label>
                  <select
                    value={form.collegeId}
                    onChange={(e) => setForm({ ...form, collegeId: Number(e.target.value) })}
                    className="input-field"
                  >
                    {colleges.map((c) => (
                      <option key={c.id} value={c.id}>{c.name} ({c.city})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">Department</label>
                  <input
                    required
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    placeholder="Computer Science"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">Year of Study</label>
                  <select
                    value={form.yearOfStudy}
                    onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}
                    className="input-field"
                  >
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                    <option>Postgraduate</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-600">Password</label>
              <input
                type="password"
                required
                minLength={4}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="input-field"
              />
              {mode === 'login' && (
                <p className="mt-1 text-[11px] text-charcoal-400">Tip: Password for all seeded demo accounts is <code className="rounded bg-surface-warm px-1 font-semibold">demo123</code></p>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full !py-3 text-sm">
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Student Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Instant Demo Auth Panel */}
        <div className="space-y-4 lg:col-span-5">
          <div className="card border-amber-200 bg-gradient-to-br from-amber-50/80 via-white to-orange-50/50 p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-extrabold text-charcoal-900">Instant Hackathon Demo Login</h2>
                  <span className="badge-demo">Demo Auth</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-charcoal-500">
                  Clearly distinguished from production authentication: these buttons bypass password entry solely for pre-seeded hackathon accounts so judges can test the 5-student group flow quickly.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.id}
                  disabled={submitting}
                  onClick={() => handleDemo(acc.email, acc.name)}
                  className="flex w-full items-center justify-between rounded-xl border border-[#EAE6E0] bg-white p-3 text-left transition hover:border-brand-400 hover:bg-brand-50/40"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ backgroundColor: acc.avatarColor }}
                    >
                      {acc.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-sm font-bold text-charcoal-900">
                        {acc.name}
                        {acc.role === 'ADMIN' && (
                          <span className="rounded bg-charcoal-900 px-1.5 py-0.5 text-[9px] font-bold text-white">ADMIN</span>
                        )}
                      </div>
                      <div className="text-[11px] text-charcoal-400">{acc.email} · {acc.department}</div>
                    </div>
                  </div>
                  <UserCheck className="h-4 w-4 text-brand-500" />
                </button>
              ))}
            </div>
          </div>

          <div className="card bg-charcoal-900 p-5 text-white">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-300">
              <Sparkles className="h-4 w-4" /> Production vs Demo Security
            </div>
            <p className="mt-2 text-xs leading-relaxed text-white/70">
              In production, CampusBites replaces Demo Auth with college SSO / verified `.edu` OTP login, refresh-token rotation, HTTPS-only cookies, and real payment gateway webhooks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
