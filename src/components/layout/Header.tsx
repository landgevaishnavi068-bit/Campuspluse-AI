import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCampus } from '../../context/CampusContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { getNavGroupsForRole } from '../../config/navigation';
import { Avatar } from '../ui/Avatar';
import type { UserRole } from '../../types/campus';

interface HeaderProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenMobileMenu: () => void;
}

export function Header({ collapsed, onToggleCollapse, onOpenMobileMenu }: HeaderProps) {
  const navigate = useNavigate();
  const { user, isDemoMode, loginAsDemo, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notifications, students, events, announcements, markNotificationRead, markAllNotificationsRead } =
    useCampus();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const roleNotifications = useMemo(() => {
    if (!user) return [];
    return notifications.filter((n) => n.targetRoles.includes(user.role));
  }, [notifications, user]);

  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !user) return [];

    const navMatches = getNavGroupsForRole(user.role)
      .flatMap((g) => g.items)
      .filter((item) => item.label.toLowerCase().includes(q))
      .slice(0, 4)
      .map((item) => ({
        id: `nav-${item.path}`,
        title: item.label,
        subtitle: 'Page',
        path: item.path,
      }));

    const studentMatches =
      user.role !== 'student'
        ? students
            .filter((s) => s.name.toLowerCase().includes(q) || s.admissionNumber.toLowerCase().includes(q))
            .slice(0, 3)
            .map((s) => ({
              id: `stu-${s.id}`,
              title: s.name,
              subtitle: `${s.admissionNumber} · ${s.className}`,
              path: '/students',
            }))
        : [];

    const eventMatches = events
      .filter((e) => e.title.toLowerCase().includes(q))
      .slice(0, 2)
      .map((e) => ({
        id: `evt-${e.id}`,
        title: e.title,
        subtitle: `Event · ${e.date}`,
        path: '/events',
      }));

    const annMatches = announcements
      .filter((a) => a.title.toLowerCase().includes(q))
      .slice(0, 2)
      .map((a) => ({
        id: `ann-${a.id}`,
        title: a.title,
        subtitle: `Announcement · ${a.category}`,
        path: '/announcements',
      }));

    return [...navMatches, ...studentMatches, ...eventMatches, ...annMatches].slice(0, 8);
  }, [searchQuery, user, students, events, announcements]);

  if (!user) return null;

  const handleRoleSwitch = (nextRole: UserRole) => {
    loginAsDemo(nextRole);
    setProfileOpen(false);
    navigate('/');
    showToast(
      `Switched to ${nextRole.charAt(0).toUpperCase() + nextRole.slice(1)} View`,
      'Navigation and authorized campus data updated.'
    );
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-[#E8ECF2] dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
      {/* Left: Sidebar Toggle + Global Search */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-[#475569] dark:text-slate-300 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
          aria-label="Open navigation drawer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:inline-flex p-2 rounded-lg text-[#475569] dark:text-slate-300 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>

        <div ref={searchRef} className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[#788392] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search pages, students, events..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#EEF2F8]/70 dark:bg-slate-800/80 border border-[#E8ECF2] dark:border-slate-700 rounded-lg text-[#202936] dark:text-slate-100 placeholder:text-[#788392] focus:outline-none focus:ring-2 focus:ring-[#239F91]/25 focus:border-[#239F91] transition-colors"
          />

          {searchOpen && searchQuery.trim() !== '' && (
            <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-800 rounded-xl shadow-lg overflow-hidden z-40">
              {searchResults.length === 0 ? (
                <div className="px-4 py-3 text-xs text-[#788392] dark:text-slate-400">
                  No results found for "{searchQuery}".
                </div>
              ) : (
                <ul className="divide-y divide-[#E8ECF2]/70 dark:divide-slate-800">
                  {searchResults.map((res) => (
                    <li key={res.id}>
                      <button
                        type="button"
                        onClick={() => {
                          navigate(res.path);
                          setSearchQuery('');
                          setSearchOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-[#EEF2F8]/70 dark:hover:bg-slate-800 transition-colors flex items-center justify-between gap-3"
                      >
                        <span className="text-xs font-medium text-[#202936] dark:text-slate-100 truncate">
                          {res.title}
                        </span>
                        <span className="text-[11px] text-[#788392] dark:text-slate-400 shrink-0">
                          {res.subtitle}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Theme Toggle, Notifications, Profile Dropdown */}
      <div className="flex items-center gap-2 shrink-0">
        {isDemoMode && (
          <span className="hidden md:inline-block text-[11px] font-medium text-[#788392] dark:text-slate-400 mr-1">
            Demo Workspace
          </span>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg text-[#475569] dark:text-slate-300 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        {/* Notifications Dropdown */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            className="relative p-2 rounded-lg text-[#475569] dark:text-slate-300 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
            aria-label="Open notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#D93848] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-800 rounded-xl shadow-xl z-40 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8ECF2] dark:border-slate-800">
                <span className="text-xs font-semibold text-[#202936] dark:text-slate-100">
                  Notifications ({unreadCount} unread)
                </span>
                <button
                  type="button"
                  onClick={() => markAllNotificationsRead(user.role)}
                  className="text-[11px] font-medium text-[#239F91] hover:underline"
                >
                  Mark all read
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#E8ECF2]/70 dark:divide-slate-800">
                {roleNotifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(item.id);
                      setNotifOpen(false);
                      navigate('/notifications');
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-[#EEF2F8]/60 dark:hover:bg-slate-800/60 transition-colors ${
                      !item.read ? 'bg-[#DCEFF5]/30 dark:bg-sky-950/20' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#202936] dark:text-slate-100 truncate">
                        {item.title}
                      </span>
                      <span className="text-[10px] text-[#788392] dark:text-slate-400 shrink-0">
                        {item.timestamp}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-1 line-clamp-2">
                      {item.message}
                    </p>
                  </button>
                ))}
              </div>
              <div className="px-4 py-2.5 border-t border-[#E8ECF2] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/40">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/notifications');
                  }}
                  className="w-full text-center text-xs font-medium text-[#4779E8] hover:underline"
                >
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((o) => !o)}
            className="flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-lg hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
            aria-label="Open account menu"
          >
            <Avatar name={user.name} avatarKey={user.avatarKey} size="sm" />
            <div className="hidden sm:block text-left min-w-0">
              <p className="text-xs font-semibold text-[#202936] dark:text-slate-100 leading-tight truncate max-w-[125px]">
                {user.name}
              </p>
              <p className="text-[11px] text-[#788392] dark:text-slate-400 capitalize leading-tight">
                {user.role}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#788392]" aria-hidden="true" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-800 rounded-xl shadow-xl z-40 overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E8ECF2] dark:border-slate-800">
                <p className="text-xs font-semibold text-[#202936] dark:text-slate-100 truncate">
                  {user.name}
                </p>
                <p className="text-[11px] text-[#788392] dark:text-slate-400 truncate">
                  {user.email}
                </p>
              </div>

              {/* Quick Demo Role Switcher */}
              <div className="px-3 py-2.5 border-b border-[#E8ECF2] dark:border-slate-800">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#788392] dark:text-slate-400 px-1 mb-1.5">
                  Switch Demo Role
                </p>
                <div className="grid grid-cols-3 gap-1">
                  {(['admin', 'faculty', 'student'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleRoleSwitch(r)}
                      className={`px-2 py-1.5 rounded-md text-[11px] font-medium capitalize transition-colors ${
                        user.role === r
                          ? 'bg-[#239F91] text-white'
                          : 'bg-[#EEF2F8] dark:bg-slate-800 text-[#475569] dark:text-slate-300 hover:bg-[#DCEFF5] dark:hover:bg-slate-700'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/profile');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#202936] dark:text-slate-200 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-[#788392]" />
                  <span>My Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#202936] dark:text-slate-200 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-[#788392]" />
                  <span>Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#202936] dark:text-slate-200 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
                >
                  <Shield className="w-3.5 h-3.5 text-[#788392]" />
                  <span>Demo Entry & Sign-In</span>
                </button>
              </div>

              <div className="p-1.5 border-t border-[#E8ECF2] dark:border-slate-800">
                <button
                  type="button"
                  onClick={async () => {
                    setProfileOpen(false);
                    await logout();
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#D93848] hover:bg-[#FCE4E6]/60 dark:hover:bg-rose-950/40 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
