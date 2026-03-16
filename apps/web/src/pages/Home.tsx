import { SignInButton, SignedIn, SignedOut, UserButton } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';

const BADGES = [
  { label: 'Cloudflare Pages', color: 'bg-orange-900/40 text-orange-300' },
  { label: 'Workers + Hono', color: 'bg-yellow-900/40 text-yellow-300' },
  { label: 'D1 Database', color: 'bg-green-900/40 text-green-300' },
  { label: 'R2 Storage', color: 'bg-blue-900/40 text-blue-300' },
  { label: 'Clerk Auth', color: 'bg-purple-900/40 text-purple-300' },
  { label: 'Resend Email', color: 'bg-pink-900/40 text-pink-300' },
  { label: 'OpenRouter AI', color: 'bg-cyan-900/40 text-cyan-300' },
  { label: 'Stripe', color: 'bg-indigo-900/40 text-indigo-300' },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
        <span className="text-xl font-bold tracking-tight">⚡ CF Stack</span>
        <div>
          <SignedOut>
            <SignInButton mode="modal">
              <button className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-500 transition text-sm font-medium">
                Sign In
              </button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-500 transition text-sm font-medium"
              >
                Dashboard
              </button>
              <UserButton />
            </div>
          </SignedIn>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center gap-8 text-center px-4">
        <div className="space-y-4">
          <h1 className="text-6xl font-bold tracking-tight">CF Stack</h1>
          <p className="text-gray-400 max-w-lg text-lg">
            Zero-surprise billing. Everything on Cloudflare's free tier.
            Clone, rename, ship.
          </p>
        </div>

        <div className="flex gap-2 flex-wrap justify-center max-w-xl">
          {BADGES.map((b) => (
            <span key={b.label} className={`px-3 py-1 rounded-full text-sm font-medium ${b.color}`}>
              {b.label}
            </span>
          ))}
        </div>

        <SignedOut>
          <SignInButton mode="modal">
            <button className="px-6 py-3 bg-blue-600 rounded-xl hover:bg-blue-500 transition font-semibold text-lg">
              Get Started →
            </button>
          </SignInButton>
        </SignedOut>
        <SignedIn>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-blue-600 rounded-xl hover:bg-blue-500 transition font-semibold text-lg"
          >
            Go to Dashboard →
          </button>
        </SignedIn>
      </main>

      <footer className="text-center py-4 text-gray-600 text-sm border-t border-gray-800">
        Built on Cloudflare · $0/month at zero users
      </footer>
    </div>
  );
}
