import { useNavigate } from 'react-router-dom';
import { ArrowRight, GraduationCap, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DEMO_COLLEGE_NAME } from '../data/campusSeed';
import type { UserRole } from '../types/campus';

const DEMO_OPTIONS: Array<{
  role: UserRole;
  title: string;
  name: string;
  subtitle: string;
  accent: string;
  icon: typeof ShieldCheck;
}> = [
  {
    role: 'admin',
    title: 'Continue as Administrator',
    name: 'Dr. Julian Mercer',
    subtitle: 'Full college operations, analytics, department management, and Pulse AI insights.',
    accent: 'bg-[#DCEFF5] text-[#2B6CB0] dark:bg-sky-950/60 dark:text-sky-300',
    icon: ShieldCheck,
  },
  {
    role: 'faculty',
    title: 'Continue as Faculty',
    name: 'Dr. Maya Lin',
    subtitle: 'Assigned classes, teaching timetable, attendance register, and assignment grading.',
    accent: 'bg-[#DDF8E9] text-[#239F91] dark:bg-emerald-950/60 dark:text-emerald-300',
    icon: Users,
  },
  {
    role: 'student',
    title: 'Continue as Student',
    name: 'Liam Vance',
    subtitle: 'Personal attendance, CGPA progress, class timetable, assignments, and Pulse AI.',
    accent: 'bg-[#F0E5FA] text-[#8054D9] dark:bg-purple-950/60 dark:text-purple-300',
    icon: GraduationCap,
  },
];

export function LoginPage() {
  const navigate = useNavigate();
  const { loginAsDemo, loginWithGoogle, firebaseReady, loading } = useAuth();
  const { showToast } = useToast();

  const handleDemoEnter = (role: UserRole) => {
    loginAsDemo(role);
    navigate('/');
    showToast(
      `Signed in to ${DEMO_COLLEGE_NAME}`,
      `Active role: ${role.charAt(0).toUpperCase() + role.slice(1)}`
    );
  };

  const handleFirebaseLogin = async () => {
    try {
      await loginWithGoogle();
      navigate('/');
    } catch (err) {
      showToast(
        'Firebase Sign-In Unavailable',
        err instanceof Error ? err.message : 'Configure VITE_FIREBASE_* env vars or use Demo Mode.',
        'error'
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF2F8] dark:bg-slate-950 flex flex-col justify-center px-4 py-12">
      <div className="max-w-4xl w-full mx-auto">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#239F91] flex items-center justify-center shadow-sm">
              <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white" aria-hidden="true">
                <path
                  d="M4 13h3.5l2.2-6 4.1 12 2.5-6H20"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-2xl font-bold text-[#202936] dark:text-white tracking-tight">
              CampusPulse AI
            </span>
          </div>
          <p className="text-sm font-medium text-[#4779E8] dark:text-sky-400">
            One Campus. One Platform. Infinite Possibilities.
          </p>
          <p className="text-xs text-[#788392] dark:text-slate-400 mt-1 max-w-xl mx-auto">
            Select a role below to explore {DEMO_COLLEGE_NAME} in Demo Mode, or authenticate with your institutional account.
          </p>
        </div>

        {/* 3 Role Demo Entry Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {DEMO_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.role}
                type="button"
                onClick={() => handleDemoEnter(opt.role)}
                className="text-left bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-800 rounded-xl p-5 hover:border-[#239F91] hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${opt.accent}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-sm font-bold text-[#202936] dark:text-white">
                    {opt.title}
                  </h2>
                  <p className="text-xs font-medium text-[#239F91] mt-0.5">{opt.name}</p>
                  <p className="text-xs text-[#788392] dark:text-slate-400 mt-2.5 leading-relaxed">
                    {opt.subtitle}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-[#E8ECF2] dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#239F91]">
                  <span>Enter Workspace</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Production Firebase Auth Box */}
        <div className="mt-6 bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#F0E5FA] dark:bg-purple-950/60 text-[#8054D9] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#202936] dark:text-white">
                Institutional Firebase Authentication
              </p>
              <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-0.5">
                {firebaseReady
                  ? 'Firebase client credentials detected. Sign in with your institutional Google account.'
                  : 'Firebase environment variables are not configured. Running in isolated CampusPulse Demo University mode.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!firebaseReady || loading}
            onClick={handleFirebaseLogin}
            className="px-4 py-2 rounded-lg border border-[#E8ECF2] dark:border-slate-700 text-xs font-semibold text-[#202936] dark:text-slate-200 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {firebaseReady ? 'Sign in with Google' : 'Demo Mode Active'}
          </button>
        </div>
      </div>
    </div>
  );
}
