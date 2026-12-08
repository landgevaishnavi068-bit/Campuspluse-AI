import {
  Activity,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  Compass,
  FileSpreadsheet,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Megaphone,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCircle2,
  Users,
  Briefcase,
  type LucideIcon,
} from 'lucide-react';
import type { UserRole } from '../types/campus';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  roles: UserRole[];
}

export interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'main',
    title: 'Main',
    items: [
      { label: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['admin', 'faculty', 'student'] },
      { label: 'My Profile', path: '/profile', icon: UserCircle2, roles: ['admin', 'faculty', 'student'] },
      { label: 'Notifications', path: '/notifications', icon: Bell, roles: ['admin', 'faculty', 'student'] },
    ],
  },
  {
    id: 'academics',
    title: 'Academics',
    items: [
      { label: 'Students', path: '/students', icon: GraduationCap, roles: ['admin', 'faculty'] },
      { label: 'Faculty', path: '/faculty', icon: Users, roles: ['admin', 'faculty', 'student'] },
      { label: 'Departments', path: '/departments', icon: Building2, roles: ['admin', 'faculty', 'student'] },
      { label: 'Classes & Divisions', path: '/classes', icon: Layers, roles: ['admin', 'faculty'] },
      { label: 'Subjects', path: '/subjects', icon: BookOpen, roles: ['admin', 'faculty', 'student'] },
      { label: 'Timetable', path: '/timetable', icon: CalendarDays, roles: ['admin', 'faculty', 'student'] },
      { label: 'Attendance', path: '/attendance', icon: ClipboardCheck, roles: ['admin', 'faculty', 'student'] },
      { label: 'Assignments', path: '/assignments', icon: CheckSquare, roles: ['admin', 'faculty', 'student'] },
      { label: 'Examinations', path: '/examinations', icon: Award, roles: ['admin', 'faculty', 'student'] },
      { label: 'Academic Records', path: '/records', icon: FileSpreadsheet, roles: ['admin', 'faculty', 'student'] },
    ],
  },
  {
    id: 'connect',
    title: 'Campus Connect',
    items: [
      { label: 'Announcements', path: '/announcements', icon: Megaphone, roles: ['admin', 'faculty', 'student'] },
      { label: 'Events', path: '/events', icon: Compass, roles: ['admin', 'faculty', 'student'] },
      { label: 'Clubs & Activities', path: '/clubs', icon: Activity, roles: ['admin', 'faculty', 'student'] },
      { label: 'Opportunities', path: '/opportunities', icon: Briefcase, roles: ['admin', 'faculty', 'student'] },
    ],
  },
  {
    id: 'intelligence',
    title: 'Intelligence',
    items: [
      { label: 'Pulse AI', path: '/pulse-ai', icon: Sparkles, roles: ['admin', 'faculty', 'student'] },
      { label: 'Analytics & Reports', path: '/analytics', icon: BarChart3, roles: ['admin', 'faculty'] },
    ],
  },
  {
    id: 'administration',
    title: 'Administration',
    items: [
      { label: 'User Management', path: '/users', icon: ShieldCheck, roles: ['admin'] },
      { label: 'College Settings', path: '/settings', icon: Settings, roles: ['admin', 'faculty', 'student'] },
      { label: 'Audit Logs', path: '/audit-logs', icon: FileSpreadsheet, roles: ['admin'] },
    ],
  },
];

export function getNavGroupsForRole(role: UserRole): NavGroup[] {
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.roles.includes(role)),
  })).filter((group) => group.items.length > 0);
}
