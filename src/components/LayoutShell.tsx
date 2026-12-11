import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  Calendar,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Globe,
  HeartHandshake,
  Home,
  Keyboard,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Scissors,
  Search,
  Settings,
  Shield,
  Store,
  Sun,
  UserCircle,
  Users,
  UserSquare2,
  X,
} from 'lucide-react';
import {
  Appointment,
  Client,
  InventoryItem,
  RouteId,
  SalonService,
  StaffMember,
} from '../types';
import { BrandCrest } from './BrandMark';

interface NavSubItem {
  id: RouteId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavItem {
  id: RouteId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeCount?: number;
  subItems?: NavSubItem[];
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

interface LayoutShellProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  onQuickJump?: (target: { route: RouteId; query?: string }) => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  darkMode: boolean;
  onToggleTheme: () => void;
  onOpenShortcutsModal: () => void;
  onOpenNewAppointment: () => void;
  appointmentAttentionCount: number;
  lowStockItems: InventoryItem[];
  appointments?: Appointment[];
  clients?: Client[];
  services?: SalonService[];
  staff?: StaffMember[];
  inventory?: InventoryItem[];
  pendingChordG: boolean;
  businessName: string;
  profileName: string;
  profileEmail: string;
  onLogout: () => void;
  subBreadcrumb?: string;
  onClearSubBreadcrumb?: () => void;
  toastMessage?: string | null;
  children: React.ReactNode;
}

const ROUTE_TITLES: Record<RouteId, string> = {
  dashboard: 'Dashboard',
  shortcuts: 'Shortcuts',
  appointments: 'Appointments',
  clients: 'Customers',
  reminders: 'Reminders',
  services: 'Services',
  staff: 'Staff',
  billing: 'Billing',
  inventory: 'Inventory',
  users: 'Users & Roles',
  roles: 'Roles & Permissions',
  audit: 'Audit Log',
  profile: 'Profile',
  'salon-setup': 'Salon Setup',
  website: 'Website',
  settings: 'Settings',
};

const ROUTE_SECTIONS: Record<RouteId, string> = {
  dashboard: 'Daily Desk',
  appointments: 'Daily Desk',
  billing: 'Daily Desk',
  clients: 'Daily Desk',
  services: 'Operations',
  staff: 'Operations',
  inventory: 'Operations',
  reminders: 'Operations',
  website: 'Admin & System',
  users: 'Admin & System',
  roles: 'Admin & System',
  audit: 'Admin & System',
  'salon-setup': 'Admin & System',
  profile: 'Admin & System',
  shortcuts: 'Admin & System',
  settings: 'Admin & System',
};

const USERS_SUB_ROUTES: RouteId[] = ['users', 'roles', 'audit', 'salon-setup', 'profile'];

export function LayoutShell({
  activeRoute,
  onNavigate,
  onQuickJump,
  sidebarCollapsed,
  onToggleSidebar,
  darkMode,
  onToggleTheme,
  onOpenShortcutsModal,
  onOpenNewAppointment,
  appointmentAttentionCount,
  lowStockItems,
  appointments = [],
  clients = [],
  services = [],
  staff = [],
  inventory = [],
  pendingChordG,
  businessName,
  profileName,
  profileEmail,
  onLogout,
  subBreadcrumb,
  onClearSubBreadcrumb,
  toastMessage,
  children,
}: LayoutShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [usersGroupExpanded, setUsersGroupExpanded] = useState(() =>
    USERS_SUB_ROUTES.includes(activeRoute)
  );
  const [quickSearch, setQuickSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement | null>(null);
  const notifContainerRef = useRef<HTMLDivElement | null>(null);
  const profileContainerRef = useRef<HTMLDivElement | null>(null);

  const profileInitial = (profileName.trim() || 'P')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'P';

  useEffect(() => {
    if (USERS_SUB_ROUTES.includes(activeRoute)) {
      setUsersGroupExpanded(true);
    }
  }, [activeRoute]);

  // Global Cmd/Ctrl+K shortcut for quick-search input
  useEffect(() => {
    const handleSearchShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      }
      if (e.key === 'Escape' && searchFocused) {
        setSearchFocused(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleSearchShortcut);
    return () => window.removeEventListener('keydown', handleSearchShortcut);
  }, [searchFocused]);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
      if (
        profileContainerRef.current &&
        !profileContainerRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navGroups: NavGroup[] = [
    {
      label: 'DAILY DESK',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
        {
          id: 'appointments',
          label: 'Appointments',
          icon: Calendar,
          badgeCount: appointmentAttentionCount,
        },
        { id: 'billing', label: 'Billing', icon: CreditCard },
        { id: 'clients', label: 'Customers', icon: Users },
      ],
    },
    {
      label: 'OPERATIONS',
      items: [
        { id: 'services', label: 'Services', icon: Scissors },
        { id: 'staff', label: 'Staff', icon: UserSquare2 },
        {
          id: 'inventory',
          label: 'Inventory',
          icon: Package,
          badgeCount: lowStockItems.length,
        },
        { id: 'reminders', label: 'Reminders', icon: HeartHandshake },
      ],
    },
    {
      label: 'ADMIN & SYSTEM',
      items: [
        { id: 'website', label: 'Website', icon: Globe },
        {
          id: 'users',
          label: 'Users & Roles',
          icon: Shield,
          subItems: [
            { id: 'users', label: 'Users', icon: UserCircle },
            { id: 'roles', label: 'Roles', icon: Shield },
            { id: 'audit', label: 'Audit Log', icon: Activity },
            { id: 'salon-setup', label: 'Salon Setup', icon: Store },
            { id: 'profile', label: 'Profile', icon: UserCircle },
          ],
        },
        { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard },
        { id: 'settings', label: 'Settings', icon: Settings },
      ],
    },
  ];

  const totalNotifications = appointmentAttentionCount + lowStockItems.length;

  const quickSearchResults = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    if (!q) {
      return {
        routes: [
          { id: 'appointments' as RouteId, label: 'Appointments Queue', hint: 'Daily Desk' },
          { id: 'billing' as RouteId, label: 'Billing & New Bill POS', hint: 'Daily Desk' },
          { id: 'clients' as RouteId, label: 'Customers Directory', hint: 'Daily Desk' },
          { id: 'inventory' as RouteId, label: 'Inventory & Stock Alerts', hint: 'Operations' },
        ],
        clients: [] as Client[],
        appointments: [] as Appointment[],
        services: [] as SalonService[],
        staff: [] as StaffMember[],
        inventory: [] as InventoryItem[],
      };
    }

    const matchingRoutes = (Object.keys(ROUTE_TITLES) as RouteId[])
      .filter((r) => ROUTE_TITLES[r].toLowerCase().includes(q) || r.toLowerCase().includes(q))
      .slice(0, 4)
      .map((r) => ({ id: r, label: ROUTE_TITLES[r], hint: ROUTE_SECTIONS[r] }));

    const matchingClients = clients
      .filter((c) => c.name.toLowerCase().includes(q) || c.mobile.replace(/\s+/g, '').includes(q.replace(/\s+/g, '')))
      .slice(0, 4);

    const matchingAppointments = appointments
      .filter(
        (a) =>
          a.code.toLowerCase().includes(q) ||
          a.clientName.toLowerCase().includes(q) ||
          a.stylist.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchingServices = services
      .filter((s) => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q))
      .slice(0, 3);

    const matchingStaff = staff
      .filter((st) => st.name.toLowerCase().includes(q) || st.roleTitle.toLowerCase().includes(q))
      .slice(0, 3);

    const matchingInventory = inventory
      .filter(
        (inv) =>
          inv.name.toLowerCase().includes(q) ||
          inv.brand.toLowerCase().includes(q) ||
          inv.category.toLowerCase().includes(q)
      )
      .slice(0, 3);

    return {
      routes: matchingRoutes,
      clients: matchingClients,
      appointments: matchingAppointments,
      services: matchingServices,
      staff: matchingStaff,
      inventory: matchingInventory,
    };
  }, [quickSearch, clients, appointments, services, staff, inventory]);

  const handleJump = (route: RouteId, query?: string) => {
    if (onQuickJump) {
      onQuickJump({ route, query });
    } else {
      onNavigate(route);
    }
    setQuickSearch('');
    setSearchFocused(false);
    setMobileSearchOpen(false);
  };

  const hasAnySearchResults =
    quickSearchResults.routes.length > 0 ||
    quickSearchResults.clients.length > 0 ||
    quickSearchResults.appointments.length > 0 ||
    quickSearchResults.services.length > 0 ||
    quickSearchResults.staff.length > 0 ||
    quickSearchResults.inventory.length > 0;

  const renderNavList = (isMobile = false) => {
    const isCollapsedDesktop = sidebarCollapsed && !isMobile;

    return (
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!isCollapsedDesktop ? (
              <div className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400 dark:text-[#8E8780]">
                {group.label}
              </div>
            ) : (
              <div className="mx-2 mb-2 border-t border-stone-200/80 dark:border-[#262321] first:hidden" />
            )}

            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const hasSubs = Boolean(item.subItems && item.subItems.length > 0);
                const isChildRouteActive = hasSubs && USERS_SUB_ROUTES.includes(activeRoute);
                const isActive = hasSubs
                  ? isCollapsedDesktop
                    ? isChildRouteActive
                    : activeRoute === item.id && !usersGroupExpanded
                  : activeRoute === item.id;

                return (
                  <div key={item.id} className="space-y-0.5">
                    <div className="relative group">
                      <button
                        type="button"
                        onClick={() => {
                          if (hasSubs) {
                            onNavigate('users');
                            if (!isCollapsedDesktop) {
                              setUsersGroupExpanded(true);
                            }
                          } else {
                            onNavigate(item.id);
                          }
                          setMobileMenuOpen(false);
                        }}
                        title={isCollapsedDesktop ? item.label : undefined}
                        aria-current={isActive ? 'page' : undefined}
                        className={`relative w-full flex items-center ${
                          isCollapsedDesktop ? 'justify-center px-2' : 'justify-between px-3'
                        } py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F] ${
                          isActive || (hasSubs && isChildRouteActive)
                            ? isActive
                              ? 'bg-[#F3ECEE] text-[#6B1D2F] dark:bg-[#2E1A20] dark:text-[#F1D5B0]'
                              : 'text-[#6B1D2F] dark:text-[#F1D5B0] bg-[#FAF5F6] dark:bg-[#22161A]'
                            : 'text-stone-600 hover:bg-stone-100/90 hover:text-stone-900 dark:text-[#B8B1AA] dark:hover:bg-[#1E1C1B] dark:hover:text-[#F4F1EE]'
                        }`}
                      >
                        {/* Thin accent indicator on active item */}
                        {(isActive || (hasSubs && isCollapsedDesktop && isChildRouteActive)) && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-[#6B1D2F] dark:bg-[#D9B679]"
                          />
                        )}

                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive || (hasSubs && isChildRouteActive)
                                ? 'text-[#6B1D2F] dark:text-[#E5C68D]'
                                : 'text-stone-500 dark:text-[#8E8780]'
                            }`}
                          />
                          {!isCollapsedDesktop && (
                            <span className="truncate whitespace-nowrap">{item.label}</span>
                          )}
                        </span>

                        {!isCollapsedDesktop && (
                          <span className="flex items-center gap-1.5 shrink-0">
                            {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                              <span
                                className={`px-1.5 py-0.5 text-[11px] font-mono-tabular font-medium rounded-md tabular-nums ${
                                  isActive
                                    ? 'bg-[#6B1D2F] text-white dark:bg-[#D9B679] dark:text-[#191716]'
                                    : 'bg-stone-200/80 text-stone-700 dark:bg-[#2A2624] dark:text-[#D5CEC7]'
                                }`}
                              >
                                {item.badgeCount}
                              </span>
                            )}
                            {hasSubs && (
                              <span
                                role="button"
                                tabIndex={0}
                                aria-label={usersGroupExpanded ? 'Collapse Users & Roles' : 'Expand Users & Roles'}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setUsersGroupExpanded((v) => !v);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setUsersGroupExpanded((v) => !v);
                                  }
                                }}
                                className="p-0.5 rounded hover:bg-stone-200/60 dark:hover:bg-[#322C2A] text-stone-400"
                              >
                                {usersGroupExpanded ? (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronRight className="h-3.5 w-3.5" />
                                )}
                              </span>
                            )}
                          </span>
                        )}
                      </button>

                      {/* Crisp hover tooltip in collapsed sidebar mode */}
                      {isCollapsedDesktop && (
                        <div
                          role="tooltip"
                          className="pointer-events-none hidden lg:group-hover:flex items-center gap-2 fixed left-[78px] -mt-8 z-50 px-2.5 py-1.5 rounded-md bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 text-xs font-medium shadow-md whitespace-nowrap"
                        >
                          <span>{item.label}</span>
                          {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                            <span className="px-1.5 py-0.2 rounded bg-white/15 dark:bg-black/10 font-mono-tabular text-[10px]">
                              {item.badgeCount}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Nested sub-routes under Users & Roles (expanded mode) */}
                    {hasSubs && usersGroupExpanded && !isCollapsedDesktop && (
                      <div className="ml-4 pl-3 border-l border-stone-200 dark:border-[#292524] space-y-0.5 py-0.5">
                        {item.subItems!.map((sub) => {
                          const SubIcon = sub.icon;
                          const isSubActive = activeRoute === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                onNavigate(sub.id);
                                setMobileMenuOpen(false);
                              }}
                              aria-current={isSubActive ? 'page' : undefined}
                              className={`relative w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 ${
                                isSubActive
                                  ? 'bg-[#F3ECEE] text-[#6B1D2F] dark:bg-[#2E1A20] dark:text-[#F1D5B0]'
                                  : 'text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-[#9E9790] dark:hover:bg-[#1E1C1B] dark:hover:text-[#F4F1EE]'
                              }`}
                            >
                              {isSubActive && (
                                <span
                                  aria-hidden="true"
                                  className="absolute left-0 top-1 bottom-1 w-[3px] rounded-full bg-[#6B1D2F] dark:bg-[#D9B679]"
                                />
                              )}
                              <SubIcon className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate whitespace-nowrap">{sub.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const currentTitle = subBreadcrumb ? subBreadcrumb : ROUTE_TITLES[activeRoute];
  const currentSection = ROUTE_SECTIONS[activeRoute];

  return (
    <div className="min-h-screen flex portal-canvas bg-[#F8F7F4] text-stone-900 dark:bg-[#111010] dark:text-[#F5F5F4]">
      {/* Skip to content link preserved from original portal */}
      <a
        href="#main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#6B1D2F] focus:text-white focus:rounded-lg focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className={`hidden lg:flex flex-col shrink-0 h-screen sticky top-0 border-r border-[#EAE6DF] dark:border-[#292524] bg-white dark:bg-[#171514] transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div
          className={`h-16 flex items-center border-b border-[#EAE6DF] dark:border-[#292524] ${
            sidebarCollapsed ? 'justify-center px-3' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            title={sidebarCollapsed ? businessName : undefined}
            className="flex items-center gap-2.5 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-[#6B1D2F] rounded-md"
          >
            <BrandCrest size={34} />
            {!sidebarCollapsed && (
              <span className="font-serif-brand text-[19px] font-semibold tracking-tight text-stone-900 dark:text-[#F5F5F4] whitespace-nowrap truncate">
                {businessName}
              </span>
            )}
          </button>
        </div>

        {renderNavList(false)}

        <div className="p-3 border-t border-[#EAE6DF] dark:border-[#292524]">
          <button
            type="button"
            onClick={onToggleSidebar}
            className={`w-full flex items-center ${
              sidebarCollapsed ? 'justify-center' : 'justify-between'
            } px-2.5 py-2 rounded-lg text-xs font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-[#A19B95] dark:hover:bg-[#23201E] dark:hover:text-[#F4F1EE] transition-colors`}
            title="Toggle sidebar ([)"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {!sidebarCollapsed && <span>Collapse sidebar</span>}
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4 shrink-0" />
            ) : (
              <PanelLeftClose className="h-4 w-4 shrink-0" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] bg-white dark:bg-[#171514] border-r border-[#EAE6DF] dark:border-[#292524] flex flex-col">
            <div className="h-16 flex items-center justify-between px-4 border-b border-[#EAE6DF] dark:border-[#292524]">
              <div className="flex items-center gap-2.5">
                <BrandCrest size={32} />
                <span className="font-serif-brand text-[18px] font-semibold text-stone-900 dark:text-[#F5F5F4]">
                  {businessName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-md text-stone-500 hover:bg-stone-100 dark:text-[#A19B95] dark:hover:bg-[#23201E]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavList(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Header */}
        <header className="h-16 shrink-0 bg-white/95 dark:bg-[#171514]/95 backdrop-blur-sm border-b border-[#EAE6DF] dark:border-[#292524] px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30">
          {/* Left: Mobile Trigger + Dynamic Page Title & Breadcrumb */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 sm:-ml-2 rounded-lg text-stone-600 hover:bg-stone-100 dark:text-[#D5CEC7] dark:hover:bg-[#23201E] shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0 flex flex-col justify-center">
              <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-[#8E8780] min-w-0">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="hover:text-stone-900 dark:hover:text-[#F5F5F4] transition-colors flex items-center shrink-0"
                  aria-label="Dashboard home"
                >
                  <Home className="h-3 w-3" />
                </button>
                <ChevronRight className="h-3 w-3 text-stone-400 shrink-0" />
                <span className="truncate">{currentSection}</span>
                {subBreadcrumb && (
                  <>
                    <ChevronRight className="h-3 w-3 text-stone-400 shrink-0" />
                    <button
                      type="button"
                      onClick={onClearSubBreadcrumb}
                      className="hover:text-stone-900 dark:hover:text-[#F5F5F4] transition-colors truncate"
                    >
                      {ROUTE_TITLES[activeRoute]}
                    </button>
                  </>
                )}
              </nav>
              <div className="text-[15px] font-display font-semibold text-stone-900 dark:text-[#F5F5F4] leading-tight truncate max-w-[130px] sm:max-w-[220px] md:max-w-none">
                {currentTitle}
              </div>
            </div>
          </div>

          {/* Right: Global Quick-Search, Primary CTA, Bell, Theme, Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Mobile Quick-Search Toggle */}
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((v) => !v);
                window.setTimeout(() => mobileSearchInputRef.current?.focus(), 30);
              }}
              aria-label="Open quick search"
              className="md:hidden p-1.5 sm:p-2 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-[#B8B1AA] dark:hover:bg-[#23201E] dark:hover:text-[#F4F1EE] transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Global Quick-Search */}
            <div ref={searchContainerRef} className="relative hidden md:block w-56 lg:w-72">
              <Search className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={quickSearch}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setQuickSearch(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Quick search..."
                aria-label="Global quick search"
                className="w-full pl-8 pr-12 py-1.5 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-stone-200 dark:border-[#342F2D] text-stone-900 dark:text-[#F5F5F4] placeholder:text-stone-400 focus:outline-none focus:border-[#6B1D2F] dark:focus:border-[#D9B679] focus:bg-white dark:focus:bg-[#171514] transition-colors"
              />
              <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono-tabular text-stone-400 bg-white dark:bg-[#262321] border border-stone-200 dark:border-[#373330] rounded">
                ⌘K
              </kbd>

              {searchFocused && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-white dark:bg-[#1C1A19] border border-stone-200 dark:border-[#2E2A27] shadow-xl p-2 z-50 max-h-80 overflow-y-auto text-xs">
                  {!hasAnySearchResults ? (
                    <div className="py-5 px-3 text-center text-stone-500 dark:text-[#A19B95]">
                      No matches for &ldquo;{quickSearch}&rdquo;
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {quickSearchResults.routes.length > 0 && (
                        <div>
                          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                            {quickSearch.trim() ? 'Pages' : 'Quick jump'}
                          </div>
                          {quickSearchResults.routes.map((r) => (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => handleJump(r.id)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-stone-100 dark:hover:bg-[#262321] text-stone-800 dark:text-[#F5F5F4]"
                            >
                              <span className="font-medium">{r.label}</span>
                              <span className="text-[11px] text-stone-400">{r.hint}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {quickSearchResults.appointments.length > 0 && (
                        <div>
                          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                            Appointments
                          </div>
                          {quickSearchResults.appointments.map((apt) => (
                            <button
                              key={apt.id}
                              type="button"
                              onClick={() => handleJump('appointments', apt.code)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-stone-100 dark:hover:bg-[#262321]"
                            >
                              <span className="truncate">
                                <span className="font-mono-tabular font-medium text-[#6B1D2F] dark:text-[#D9B679] mr-1.5">
                                  {apt.code}
                                </span>
                                <span className="text-stone-800 dark:text-[#F5F5F4]">{apt.clientName}</span>
                              </span>
                              <span className="text-[11px] text-stone-400 shrink-0 ml-2">{apt.stylist}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {quickSearchResults.clients.length > 0 && (
                        <div>
                          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                            Customers
                          </div>
                          {quickSearchResults.clients.map((cli) => (
                            <button
                              key={cli.id}
                              type="button"
                              onClick={() => handleJump('clients', cli.name)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-stone-100 dark:hover:bg-[#262321]"
                            >
                              <span className="font-medium text-stone-800 dark:text-[#F5F5F4]">{cli.name}</span>
                              <span className="font-mono-tabular text-[11px] text-stone-400">{cli.mobile}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {quickSearchResults.services.length > 0 && (
                        <div>
                          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                            Services
                          </div>
                          {quickSearchResults.services.map((srv) => (
                            <button
                              key={srv.id}
                              type="button"
                              onClick={() => handleJump('services', srv.name)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-stone-100 dark:hover:bg-[#262321]"
                            >
                              <span className="font-medium text-stone-800 dark:text-[#F5F5F4]">{srv.name}</span>
                              <span className="font-mono-tabular text-[11px] text-stone-500">
                                ₹{srv.price.toLocaleString('en-IN')}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {quickSearchResults.staff.length > 0 && (
                        <div>
                          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                            Staff
                          </div>
                          {quickSearchResults.staff.map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => handleJump('staff', st.name)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-stone-100 dark:hover:bg-[#262321]"
                            >
                              <span className="font-medium text-stone-800 dark:text-[#F5F5F4]">{st.name}</span>
                              <span className="text-[11px] text-stone-400">{st.roleTitle}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {quickSearchResults.inventory.length > 0 && (
                        <div>
                          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                            Inventory
                          </div>
                          {quickSearchResults.inventory.map((inv) => (
                            <button
                              key={inv.id}
                              type="button"
                              onClick={() => handleJump('inventory', inv.name)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-stone-100 dark:hover:bg-[#262321]"
                            >
                              <span className="font-medium text-stone-800 dark:text-[#F5F5F4] truncate mr-2">
                                {inv.name}
                              </span>
                              <span className="font-mono-tabular text-[11px] text-stone-400 shrink-0">
                                {inv.inStock} {inv.unit}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Primary CTA wired to existing Appointments modal */}
            <button
              type="button"
              onClick={onOpenNewAppointment}
              aria-label="New Appointment"
              title="New Appointment"
              className="inline-flex items-center justify-center gap-1.5 h-8 w-8 sm:h-auto sm:w-auto sm:px-3.5 sm:py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white transition-colors whitespace-nowrap shrink-0 shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F]"
            >
              <Plus className="h-4 w-4 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span className="hidden sm:inline">New Appointment</span>
            </button>

            <button
              type="button"
              onClick={onOpenShortcutsModal}
              title="Keyboard shortcuts (?)"
              aria-label="Keyboard shortcuts"
              className="hidden xl:inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-[#B8B1AA] dark:hover:bg-[#23201E] dark:hover:text-[#F4F1EE] transition-colors whitespace-nowrap"
            >
              <Keyboard className="h-3.5 w-3.5" />
            </button>

            {/* Notifications Popover */}
            <div ref={notifContainerRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative p-1.5 sm:p-2 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-[#B8B1AA] dark:hover:bg-[#23201E] dark:hover:text-[#F4F1EE] transition-colors"
              >
                <Bell className="h-4 w-4" />
                {totalNotifications > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#B45309] text-white text-[10px] font-mono-tabular font-semibold flex items-center justify-center">
                    {totalNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 max-w-80 rounded-xl bg-white dark:bg-[#1C1A19] border border-[#EAE6DF] dark:border-[#2E2A27] shadow-lg p-3 z-40">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-100 dark:border-[#2A2624]">
                    <span className="text-xs font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
                      Attention needed
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-stone-500 hover:text-stone-900 dark:text-[#A19B95]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('appointments');
                        setNotifOpen(false);
                      }}
                      className="w-full text-left p-2.5 rounded-lg bg-[#F8F7F4] dark:bg-[#23201E] hover:bg-stone-100 dark:hover:bg-[#2B2725] transition-colors flex items-start gap-2.5"
                    >
                      <AlertTriangle className="h-4 w-4 text-[#B45309] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-stone-900 dark:text-[#F4F1EE]">
                          {appointmentAttentionCount} Website requests waiting
                        </div>
                        <div className="text-stone-500 dark:text-[#A19B95] mt-0.5">
                          Open Appointments to confirm or reschedule.
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('inventory');
                        setNotifOpen(false);
                      }}
                      className="w-full text-left p-2.5 rounded-lg bg-[#F8F7F4] dark:bg-[#23201E] hover:bg-stone-100 dark:hover:bg-[#2B2725] transition-colors flex items-start gap-2.5"
                    >
                      <Package className="h-4 w-4 text-[#B45309] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-stone-900 dark:text-[#F4F1EE]">
                          {lowStockItems.length} products at or below alert level
                        </div>
                        <div className="text-stone-500 dark:text-[#A19B95] mt-0.5">
                          {lowStockItems.length > 0
                            ? lowStockItems.map((i) => i.name).join(' & ')
                            : 'All inventory levels healthy.'}
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              title="Toggle light/dark theme (D)"
              aria-label="Toggle light/dark theme"
              className="p-1.5 sm:p-2 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-[#B8B1AA] dark:hover:bg-[#23201E] dark:hover:text-[#F4F1EE] transition-colors"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Clean Single-Owner Profile Pill & 2-Item Menu */}
            <div ref={profileContainerRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 p-0.5 sm:pl-1.5 sm:pr-2.5 sm:py-1 rounded-full bg-[#F8F7F4] hover:bg-[#F1EEE7] dark:bg-[#221F1D] dark:hover:bg-[#2A2624] border border-[#EAE6DF] dark:border-[#342F2D] transition-colors"
              >
                <span className="h-7 w-7 rounded-full bg-[#6B1D2F] text-[#FAF5EC] text-[11px] font-display font-semibold flex items-center justify-center shrink-0">
                  {profileInitial}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-stone-900 dark:text-[#F4F1EE] whitespace-nowrap">
                  <span>{profileName}</span>
                  <span className="text-stone-400" aria-hidden="true">
                    •
                  </span>
                  <span className="text-stone-600 dark:text-[#A8A29E]">Owner</span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-stone-400 hidden sm:block shrink-0" />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  aria-label="Owner menu"
                  className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-[#1C1A19] border border-[#EAE6DF] dark:border-[#2E2A27] shadow-[0_8px_24px_rgba(24,20,16,0.08)] p-1.5 z-40"
                >
                  <div className="px-2.5 py-2 mb-1 border-b border-[#EAE6DF] dark:border-[#2A2624]">
                    <div className="text-xs font-display font-semibold text-stone-900 dark:text-[#F4F1EE] truncate">
                      {profileName} • Owner
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-[#A19B95] truncate">
                      {profileEmail}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onNavigate('settings');
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-stone-700 dark:text-[#D5CEC7] hover:bg-[#F8F7F4] dark:hover:bg-[#262321] transition-colors"
                  >
                    <Settings className="h-3.5 w-3.5 text-stone-500 dark:text-[#A19B95]" />
                    <span>Settings</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-red-700 dark:text-[#FCA5A5] hover:bg-red-50 dark:hover:bg-[#2D1517] transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Quick-Search Bar */}
        {mobileSearchOpen && (
          <div className="md:hidden bg-white dark:bg-[#171514] border-b border-stone-200 dark:border-[#292524] px-3.5 py-2.5 space-y-2 z-20 shadow-sm">
            <div className="relative flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={mobileSearchInputRef}
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search pages, clients, appointments..."
                aria-label="Mobile quick search"
                className="w-full min-h-[40px] pl-8 pr-3 py-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-stone-200 dark:border-[#342F2D] text-stone-900 dark:text-[#F5F5F4]"
              />
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen(false);
                  setQuickSearch('');
                }}
                className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-[#23201E]"
                aria-label="Close mobile search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-1 text-xs">
              {!hasAnySearchResults ? (
                <div className="py-3 text-center text-stone-500">No matches for &ldquo;{quickSearch}&rdquo;</div>
              ) : (
                <>
                  {quickSearchResults.routes.map((r) => (
                    <button
                      key={`mob-r-${r.id}`}
                      type="button"
                      onClick={() => handleJump(r.id)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-stone-100 dark:hover:bg-[#262321]"
                    >
                      <span className="font-medium">{r.label}</span>
                      <span className="text-[11px] text-stone-400">{r.hint}</span>
                    </button>
                  ))}
                  {quickSearchResults.appointments.map((apt) => (
                    <button
                      key={`mob-a-${apt.id}`}
                      type="button"
                      onClick={() => handleJump('appointments', apt.code)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-stone-100 dark:hover:bg-[#262321]"
                    >
                      <span className="truncate mr-2">{apt.code} · {apt.clientName}</span>
                      <span className="text-[11px] text-stone-400 shrink-0">{apt.stylist}</span>
                    </button>
                  ))}
                  {quickSearchResults.clients.map((cli) => (
                    <button
                      key={`mob-c-${cli.id}`}
                      type="button"
                      onClick={() => handleJump('clients', cli.name)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-stone-100 dark:hover:bg-[#262321]"
                    >
                      <span className="truncate mr-2">{cli.name}</span>
                      <span className="font-mono-tabular text-[11px] text-stone-400 shrink-0">{cli.mobile}</span>
                    </button>
                  ))}
                  {quickSearchResults.services.map((srv) => (
                    <button
                      key={`mob-s-${srv.id}`}
                      type="button"
                      onClick={() => handleJump('services', srv.name)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-stone-100 dark:hover:bg-[#262321]"
                    >
                      <span className="truncate mr-2">{srv.name}</span>
                      <span className="font-mono-tabular text-[11px] text-stone-400 shrink-0">₹{srv.price.toLocaleString('en-IN')}</span>
                    </button>
                  ))}
                  {quickSearchResults.staff.map((st) => (
                    <button
                      key={`mob-st-${st.id}`}
                      type="button"
                      onClick={() => handleJump('staff', st.name)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-stone-100 dark:hover:bg-[#262321]"
                    >
                      <span className="truncate mr-2">{st.name}</span>
                      <span className="text-[11px] text-stone-400 shrink-0">{st.roleTitle}</span>
                    </button>
                  ))}
                  {quickSearchResults.inventory.map((inv) => (
                    <button
                      key={`mob-inv-${inv.id}`}
                      type="button"
                      onClick={() => handleJump('inventory', inv.name)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-stone-100 dark:hover:bg-[#262321]"
                    >
                      <span className="truncate mr-2">{inv.name}</span>
                      <span className="text-[11px] text-stone-400 shrink-0">{inv.inStock} {inv.unit}</span>
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main id="main-workspace" className="flex-1 px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 max-w-[1380px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* G-chord HUD feedback */}
      {pendingChordG && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 px-3.5 py-2 rounded-lg bg-stone-900 text-white dark:bg-[#F4F1EE] dark:text-stone-900 shadow-lg text-xs font-medium flex items-center gap-2">
          <kbd className="px-1.5 py-0.5 rounded bg-white/15 dark:bg-black/10 font-mono-tabular">
            G
          </kbd>
          <span>then press destination key (D, A, C, R, V, T...)</span>
        </div>
      )}

      {/* Non-blocking Device Toast Banner (controlled by Settings -> Toast notifications) */}
      {toastMessage && !pendingChordG && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 px-4 py-2.5 rounded-xl bg-stone-900 text-[#FAF9F6] dark:bg-[#23201E] dark:border dark:border-[#3A3532] shadow-xl text-xs font-medium flex items-center gap-2.5 sm:max-w-sm"
        >
          <span className="h-2 w-2 rounded-full bg-[#D9B679] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
