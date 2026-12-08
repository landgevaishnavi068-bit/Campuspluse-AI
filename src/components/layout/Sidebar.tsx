import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import { getNavGroupsForRole } from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/Avatar';

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ collapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  const { user } = useAuth();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    main: true,
    academics: true,
    connect: true,
    intelligence: true,
    administration: true,
  });

  if (!user) return null;

  const groups = getNavGroupsForRole(user.role);

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderContent = (isMobile = false) => {
    const isCollapsed = collapsed && !isMobile;

    return (
      <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-[#E8ECF2] dark:border-slate-800 select-none">
        {/* Top Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#E8ECF2] dark:border-slate-800 shrink-0">
          <NavLink
            to="/"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#239F91] flex items-center justify-center shrink-0 shadow-xs">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5 text-white"
                aria-hidden="true"
              >
                <path
                  d="M4 13h3.5l2.2-6 4.1 12 2.5-6H20"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            {!isCollapsed && (
              <span className="text-[15px] font-bold tracking-tight text-[#202936] dark:text-white whitespace-nowrap truncate">
                CampusPulse AI
              </span>
            )}
          </NavLink>
          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-[#788392] hover:text-[#202936] dark:hover:text-white hover:bg-[#EEF2F8] dark:hover:bg-slate-800"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* User Profile Summary */}
        <div className="px-3.5 py-3.5 border-b border-[#E8ECF2] dark:border-slate-800 shrink-0">
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2.5'}`}>
            <Avatar name={user.name} avatarKey={user.avatarKey} size="sm" />
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#202936] dark:text-slate-100 truncate">
                  {user.name}
                </p>
                <p className="text-[11px] text-[#788392] dark:text-slate-400 capitalize truncate">
                  {user.role} · {user.collegeName.split(' ')[0]}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-3" aria-label="Primary Sidebar">
          {groups.map((group) => {
            const isOpen = openGroups[group.id] ?? true;

            return (
              <div key={group.id}>
                {!isCollapsed ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-semibold tracking-wider text-[#788392] dark:text-slate-400 uppercase hover:text-[#202936] dark:hover:text-slate-200 transition-colors"
                  >
                    <span>{group.title}</span>
                    {isOpen ? (
                      <ChevronDown className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="w-3 h-3" aria-hidden="true" />
                    )}
                  </button>
                ) : (
                  <div className="h-px bg-[#E8ECF2] dark:bg-slate-800 mx-2 my-2" />
                )}

                {(isOpen || isCollapsed) && (
                  <div className="mt-1 space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          end={item.path === '/'}
                          onClick={onCloseMobile}
                          title={isCollapsed ? item.label : undefined}
                          className={({ isActive }) =>
                            `flex items-center ${
                              isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
                            } py-2 rounded-lg text-[13px] font-medium transition-all duration-150 whitespace-nowrap ${
                              isActive
                                ? 'bg-[#239F91] text-white shadow-xs'
                                : 'text-[#475569] dark:text-slate-300 hover:bg-[#EEF2F8] dark:hover:bg-slate-800/80 hover:text-[#202936] dark:hover:text-white'
                            }`
                          }
                        >
                          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                          {!isCollapsed && <span className="truncate">{item.label}</span>}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[72px]' : 'w-[216px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[240px] max-w-[80vw] h-full z-10">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
