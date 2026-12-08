const AVATAR_PATHS: Record<string, string> = {
  admin_dean: '/src/assets/images/avatar_admin_dean_1796706194120.jpg',
  faculty_prof: '/src/assets/images/avatar_faculty_prof_1796706194217.jpg',
  student_lead: '/src/assets/images/avatar_student_lead_1796706194694.jpg',
  student_two: '/src/assets/images/avatar_student_two_1796706195222.jpg',
  student_three: '/src/assets/images/avatar_student_three_1796706197172.jpg',
};

export function resolveAvatarUrl(avatarKey?: string): string | undefined {
  if (!avatarKey) return undefined;
  return AVATAR_PATHS[avatarKey];
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'CP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_TONES = [
  'bg-[#DCEFF5] text-[#1D5C75]',
  'bg-[#DDF8E9] text-[#186843]',
  'bg-[#F0E5FA] text-[#5B35A8]',
  'bg-[#FCE4E6] text-[#9B2C38]',
  'bg-[#E6ECFB] text-[#2B4FA8]',
];

export function getAvatarTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_TONES.length;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}
