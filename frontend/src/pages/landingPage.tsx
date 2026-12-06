import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBoardStore } from '../store/useBoardStore';
import { AuthModal } from '../components/AuthModal';
import { ArrowRight } from 'lucide-react';
import { workspace, pasted, dragdrop, security } from '../assets/index';
import { Footer } from '../components/Footer';

const grain = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const features = [
  {
    label: 'Shared workspaces',
    title: 'Organize every project in one place',
    body: 'Create dedicated workspaces for different teams, clients, and initiatives. Keep tasks, discussions, and progress neatly separated.',
    image: workspace,
    alt: 'Shared workspaces',
  },
  {
    label: 'Real-time collaboration',
    title: 'Work together without delays',
    body: 'Every update is synced instantly across connected users, so everyone stays aligned and up to date.',
    image: pasted,
    alt: 'Real-time collaboration',
  },
  {
    label: 'Task management',
    title: 'Move work forward visually',
    body: 'Drag and drop tasks between stages and track progress with a simple, intuitive workflow.',
    image: dragdrop,
    alt: 'Task management',
  },
  {
    label: 'Security and reliability',
    title: 'Built for secure team collaboration',
    body: 'Authentication, validation, and structured data handling keep your workspaces secure and dependable.',
    image: security,
    alt: 'Security',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user } = useBoardStore();

  const goToApp = () => navigate(user ? '/dashboard' : '/login');

  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900 antialiased font-sans flex flex-col overflow-x-hidden">

      {/* Site-wide mesh gradient */}
      <div
        aria-hidden
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 60% 55% at 5% 8%, #60a5fa 0%, transparent 65%),
            radial-gradient(ellipse 50% 50% at 95% 15%, #a5b4fc 0%, transparent 65%),
            radial-gradient(ellipse 55% 55% at 100% 70%, #7dd3fc 0%, transparent 65%),
            radial-gradient(ellipse 60% 55% at 0% 95%, #3b82f6 0%, transparent 65%),
            radial-gradient(ellipse 45% 40% at 50% 45%, #ffffff 0%, transparent 75%),
            linear-gradient(to bottom, #dbeafe, #f1f5f9)
          `,
        }}
      />
      <div
        aria-hidden
        className="fixed inset-0 z-0 pointer-events-none opacity-20 mix-blend-multiply"
        style={{ backgroundImage: grain }}
      />

      {/* NAV: floating glass bar */}
      <nav className="sticky top-4 z-50 px-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between rounded-full border border-white/70 bg-white/60 backdrop-blur-xl shadow-sm shadow-blue-900/5 pl-6 pr-2 py-2">
          <div className="leading-none">
            <span className="block text-base font-bold tracking-tight text-slate-950">CollabBoard</span>
            <span className="block text-[11px] text-slate-500 mt-0.5">Project tracking app</span>
          </div>

          {user ? (
            <button
              onClick={() => navigate('/dashboard')}
              className="text-xs font-semibold bg-slate-900 hover:bg-slate-950 text-white px-4 py-2.5 rounded-full transition-colors"
            >
              Open dashboard ({user.name.split(' ')[0]})
            </button>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="text-xs font-semibold bg-slate-900 hover:bg-slate-950 text-white px-5 py-2.5 rounded-full transition-colors"
            >
              Sign in
            </button>
          )}
        </div>
      </nav>

      {/* HERO */}
      <header className="relative z-10 px-6 pt-24 pb-28 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/60 backdrop-blur px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            Project management for teams
          </span>

          <h1 className="mt-6 font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-slate-950 leading-[1.08]">
            Collaborate. Organize. Track. Deliver. Succeed.
          </h1>

          <p className="mt-6 text-base md:text-lg text-slate-700 max-w-xl mx-auto leading-relaxed">
            Streamline your project management and enhance team collaboration with one shared board.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={goToApp}
              className="bg-slate-900 hover:bg-slate-950 text-white font-semibold text-sm px-6 py-3 rounded-full transition-colors inline-flex items-center gap-2 shadow-lg shadow-slate-900/20"
            >
              {user ? 'Go to your workspaces' : 'Get started'}
              <ArrowRight size={16} />
            </button>
            <a
              href="#features"
              className="text-sm font-semibold text-slate-900 px-6 py-3 rounded-full border border-slate-900/20 bg-white/50 hover:bg-white/80 backdrop-blur transition-colors"
            >
              See features
            </a>
          </div>
        </div>
      </header>

      {/* FEATURES */}
      <main id="features" className="relative z-10 max-w-6xl mx-auto w-full px-6 sm:px-8 pb-24 flex-1 scroll-mt-24">
        <div className="text-center mb-20">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-slate-950">
            Everything your team needs
          </h2>
          <p className="text-slate-600 mt-3 max-w-2xl mx-auto">
            Manage projects, collaborate in real time, and keep work moving from planning to delivery.
          </p>
        </div>

        <div className="space-y-28">
          {features.map((f, i) => {
            const reversed = i % 2 === 1;
            return (
              <section key={f.label} className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
                <div className={reversed ? 'lg:order-2' : ''}>
                  <div className="rounded-3xl border border-white/80 bg-white/50 backdrop-blur p-2 shadow-xl shadow-blue-900/10">
                    <img src={f.image} alt={f.alt} className="rounded-2xl w-full" />
                  </div>
                </div>

                <div className={reversed ? 'lg:order-1' : ''}>
                  <span className="text-blue-700 font-semibold text-sm">{f.label}</span>
                  <h3 className="font-serif text-3xl md:text-4xl font-bold mt-3 mb-4 text-slate-950 leading-tight">
                    {f.title}
                  </h3>
                  <p className="text-slate-600 leading-relaxed max-w-md">{f.body}</p>
                </div>
              </section>
            );
          })}
        </div>

        {/* CLOSING CTA */}
        <section className="mt-32 rounded-3xl border border-white/80 bg-white/60 backdrop-blur-xl px-8 py-14 text-center shadow-xl shadow-blue-900/10">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-slate-950">
            Get your team on one board
          </h2>
          <p className="text-slate-600 mt-3 max-w-md mx-auto">
            Set up a workspace in a minute and start tracking work together.
          </p>
          <button
            onClick={goToApp}
            className="mt-8 bg-slate-900 hover:bg-slate-950 text-white font-semibold text-sm px-6 py-3 rounded-full transition-colors inline-flex items-center gap-2 shadow-lg shadow-slate-900/20"
          >
            {user ? 'Go to your workspaces' : 'Get started'}
            <ArrowRight size={16} />
          </button>
        </section>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
};