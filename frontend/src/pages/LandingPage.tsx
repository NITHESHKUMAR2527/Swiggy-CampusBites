import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users, ArrowRight, Sparkles, Split, Percent, ShieldCheck,
  Clock, Award, Store, Star, CheckCircle2, Quote
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const HOW_IT_WORKS = [
  { step: '01', icon: Users, title: 'Create a Squad', desc: 'Name your group, pick your campus drop gate, set a deadline, and share a 1-tap invite code.' },
  { step: '02', icon: Store, title: 'Pick Your Own Food', desc: 'Everyone adds their favorite dishes to the shared cart — protected so nobody edits your meal.' },
  { step: '03', icon: Split, title: 'Smart Split & Discounts', desc: 'Delivery fees & group discounts are split fairly down to ₹0.01 using proportional allocation.' },
  { step: '04', icon: Clock, title: 'Track Together', desc: 'Confirm simulated split payments, place the order, track stages, and earn CampusBites rewards.' },
];

const BENEFITS = [
  { icon: Percent, title: 'Higher Group Discounts', desc: 'Pool orders across friends to unlock ₹20, ₹50, and ₹100 hypothetical CampusBites discount tiers.' },
  { icon: Split, title: 'Zero Bill Confusion', desc: 'Hamilton Largest Remainder apportionment guarantees individual shares always add up exactly.' },
  { icon: Sparkles, title: 'SmartBite AI Budget Picks', desc: 'Enter your ₹ budget, diet, and cuisine — get instant affordable meal & combo recommendations.' },
  { icon: ShieldCheck, title: 'Protected Member Carts', desc: 'Server-verified ownership prevents friends from accidentally changing or deleting your items.' },
  { icon: Award, title: 'Campus Rewards & Badges', desc: 'Earn simulated points for your first group order, inviting 3 friends, and hitting squad milestones.' },
  { icon: Store, title: 'Swiggy Ecosystem Ready', desc: 'Modular MCP-compatible adapter architecture cleanly separates live discovery from demo mode.' },
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Nithi S.',
    dept: 'CSE, 3rd Year · ABC Engineering College',
    text: 'Before CampusBites, splitting delivery charges across 5 friends took 20 minutes on WhatsApp. Now everyone adds their meal and sees the exact rupee they owe!',
  },
  {
    name: 'Priya R.',
    dept: 'CSE, 3rd Year · ABC Engineering College',
    text: 'SmartBite AI helped me pick a filling meal combo under ₹140 without guessing prices. Plus our hostel gang saved delivery fees every single lunch.',
  },
  {
    name: 'Karthik V.',
    dept: 'IT, 3rd Year · ABC Engineering College',
    text: 'I love that nobody can accidentally remove my Chicken Fried Rice from the group cart. Super smooth for late-night hackathon sprints!',
  },
];

export const LandingPage: React.FC = () => {
  const { demoLogin, student } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const launchDemo = async () => {
    try {
      if (!student) {
        await demoLogin('nithi@campusbites.demo');
        toast('Logged in as Nithi (Demo Auth)! Welcome to CampusBites.');
      }
      navigate('/dashboard');
    } catch (e: any) {
      toast(e.message || 'Could not start demo session', 'error');
      navigate('/auth');
    }
  };

  return (
    <div className="min-h-screen bg-surface-warm text-charcoal-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#EAE6E0] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm font-semibold text-charcoal-600 md:flex">
            <a href="#how-it-works" className="hover:text-brand-600">How It Works</a>
            <a href="#benefits" className="hover:text-brand-600">Benefits</a>
            <a href="#demo-scenario" className="hover:text-brand-600">Live Split Preview</a>
            <a href="#testimonials" className="hover:text-brand-600">Stories</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link to="/auth" className="btn-secondary !px-4 !py-2 text-xs sm:text-sm">Login</Link>
            <button onClick={launchDemo} className="btn-primary !px-4 !py-2 text-xs sm:text-sm">
              Try Demo <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#FFF9F4] to-surface-warm pb-16 pt-12 sm:pt-16 lg:pb-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-bold text-brand-700">
              <Sparkles className="h-3.5 w-3.5" />
              Swiggy Food for Thought 2.0 · Prototype
            </div>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-charcoal-900 sm:text-5xl lg:text-6xl">
              Order Together.{' '}
              <span className="bg-gradient-to-r from-brand-500 to-brand-600 bg-clip-text text-transparent">
                Save Together.
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-charcoal-500 sm:text-lg">
              <strong className="font-semibold text-charcoal-800">Good Food. Great Friends. Smarter Orders.</strong>{' '}
              CampusBites helps college students in India pool group orders, pick their own meals, split bills fairly to the last paisa, unlock group discounts, and discover budget eats with SmartBite AI.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={launchDemo} className="btn-primary !px-6 !py-3.5 text-base">
                <Users className="h-5 w-5" /> Create Group Order
              </button>
              <Link to="/restaurants" className="btn-secondary !px-6 !py-3.5 text-base">
                <Store className="h-5 w-5" /> Explore Restaurants
              </Link>
            </div>

            <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-[#EAE6E0] pt-6">
              <div>
                <div className="text-2xl font-extrabold text-charcoal-900">₹50+</div>
                <div className="text-xs font-medium text-charcoal-400">Demo group savings</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-charcoal-900">₹0.01</div>
                <div className="text-xs font-medium text-charcoal-400">Exact split precision</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-charcoal-900">1-Click</div>
                <div className="text-xs font-medium text-charcoal-400">CSE Squad demo</div>
              </div>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#EAE6E0] bg-white p-2.5 shadow-soft">
              <img
                src="/images/hero-feast.jpg"
                alt="CampusBites group feast with burger, pizza, biryani, paneer roll, fries and iced coffee"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              {/* Floating live split preview pill */}
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/60 bg-charcoal-900/85 p-4 text-white backdrop-blur-md sm:left-6 sm:right-auto sm:w-80">
                <div className="flex items-center justify-between text-xs font-semibold text-brand-300">
                  <span>CSE Lunch Squad · 5 Members</span>
                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">DEMO</span>
                </div>
                <div className="mt-1.5 flex items-baseline justify-between">
                  <span className="text-xl font-extrabold">₹580 Final Bill</span>
                  <span className="text-xs text-emerald-300">−₹50 saved!</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div className="h-full w-[72%] rounded-full bg-brand-500" />
                </div>
                <div className="mt-1.5 text-[11px] text-white/75">Add ₹220 more to unlock next tier · Delivery ₹50 pooled</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600">Simple 4-Step Flow</span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-charcoal-900 sm:text-4xl">How CampusBites Works</h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map(({ step, icon: Icon, title, desc }) => (
            <div key={step} className="card group relative p-6 transition hover:-translate-y-1 hover:shadow-soft">
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-3xl font-extrabold text-charcoal-900/10">{step}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-charcoal-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Transparent Split Example Preview */}
      <section id="demo-scenario" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-charcoal-900 p-6 text-white shadow-soft sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/20 px-3 py-1 text-xs font-bold text-brand-300">
                Ready Hackathon Demo Scenario
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight">CSE Lunch Squad · Campus Food Hub</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                See how 5 students order different items, share ₹50 in delivery & charges, apply the ₹50 demo squad bonus, and pay the exact proportional amount — verified down to the paisa.
              </p>
              <button onClick={launchDemo} className="btn-primary mt-6 !px-6 !py-3">
                Open Interactive Demo <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                <div className="grid gap-2.5 text-sm sm:grid-cols-2">
                  {[
                    ['Nithi', 'Chicken Burger', '₹120'],
                    ['Aarav (Friend 1)', 'Veg Pizza', '₹150'],
                    ['Karthik (Friend 2)', 'Chicken Fried Rice', '₹140'],
                    ['Priya (Friend 3)', 'Paneer Roll', '₹100'],
                    ['Rohan (Friend 4)', 'French Fries', '₹70'],
                  ].map(([who, dish, price]) => (
                    <div key={who} className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5">
                      <div>
                        <div className="font-semibold text-white">{who}</div>
                        <div className="text-xs text-white/60">{dish}</div>
                      </div>
                      <span className="font-bold text-brand-300">{price}</span>
                    </div>
                  ))}
                  <div className="flex flex-col justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" /> Subtotal ₹580 + ₹50 − ₹50
                    </div>
                    <div className="mt-0.5 text-lg font-extrabold text-white">Final Bill: ₹580</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">Built For Indian Campuses</span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-charcoal-900">Why Students Switch to CampusBites</h2>
          </div>
          <Link to="/ai" className="btn-secondary text-sm">
            Try SmartBite AI <Sparkles className="h-4 w-4 text-brand-500" />
          </Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-charcoal-900">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-charcoal-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="border-y border-[#EAE6E0] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-charcoal-900">Loved by Student Squads</h2>
              <p className="mt-1 text-sm text-charcoal-400">Sample student feedback curated for the hackathon prototype.</p>
            </div>
            <span className="badge-demo">Demo Testimonials</span>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {DEMO_TESTIMONIALS.map((t) => (
              <div key={t.name} className="flex flex-col justify-between rounded-2xl border border-[#EAE6E0] bg-surface-warm p-6">
                <div>
                  <div className="flex items-center gap-0.5 text-brand-500">
                    {[1, 2, 3, 4, 5].map((n) => <Star key={n} className="h-4 w-4 fill-current" />)}
                  </div>
                  <Quote className="mt-4 h-6 w-6 text-brand-300" />
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-700">{t.text}</p>
                </div>
                <div className="mt-5 border-t border-[#E2DDD6] pt-4">
                  <div className="text-sm font-bold text-charcoal-900">{t.name}</div>
                  <div className="text-xs text-charcoal-400">{t.dept}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-charcoal-900 py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <Logo dark />
            <p className="mt-3 max-w-md text-xs leading-relaxed text-white/60">
              CampusBites is an original student-focused prototype built for Swiggy Food for Thought 2.0. All restaurants, offers, rewards, tracking updates, and payments shown are simulated demo data.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-semibold text-white/75">
            <Link to="/dashboard" className="hover:text-brand-400">Dashboard</Link>
            <Link to="/restaurants" className="hover:text-brand-400">Restaurants</Link>
            <Link to="/ai" className="hover:text-brand-400">SmartBite AI</Link>
            <Link to="/admin" className="hover:text-brand-400">Admin Analytics</Link>
            <Link to="/auth" className="hover:text-brand-400">Demo Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
