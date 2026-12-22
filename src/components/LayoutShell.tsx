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
              <div className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#786A70] dark:text-[#C2AEB5]/80">
                {group.label}
              </div>
            ) : (
              <div className="mx-2 mb-2 border-t border-[#EADFDA] dark:border-[#493740] first:hidden" />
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
                        } py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#852C49] dark:focus-visible:outline-[#D49AA8] ${
                          isActive || (hasSubs && isChildRouteActive)
                            ? isActive
                              ? 'bg-[#852C49] text-white dark:bg-[#49323C] dark:text-[#F4EDEF] shadow-xs'
                              : 'text-[#4B2635] dark:text-[#D49AA8] bg-[#EAD5D5] dark:bg-[#382B32]'
                            : 'text-[#4B2635] hover:bg-[#EAD5D5] hover:text-[#35272D] dark:text-[#C2AEB5] dark:hover:bg-[#382B32] dark:hover:text-[#F4EDEF]'
                        }`}
                      >
                        {/* Thin accent indicator on active item */}
                        {(isActive || (hasSubs && isCollapsedDesktop && isChildRouteActive)) && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-[#C5A16D] dark:bg-[#D49AA8]"
                          />
                        )}

                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive
                                ? 'text-white dark:text-[#D49AA8]'
                                : hasSubs && isChildRouteActive
                                  ? 'text-[#852C49] dark:text-[#D49AA8]'
                                  : 'text-[#4B2635] dark:text-[#C2AEB5]'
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
                                    ? 'bg-white/20 text-white dark:bg-[#D49AA8] dark:text-[#211B1E]'
                                    : 'bg-[#EAD5D5] text-[#4B2635] dark:bg-[#382B32] dark:text-[#C2AEB5]'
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
                                className={`p-0.5 rounded ${
                                  isActive
                                    ? 'hover:bg-white/20 text-white dark:text-[#C2AEB5]'
                                    : 'hover:bg-[#EAD5D5] dark:hover:bg-[#493740] text-[#4B2635] dark:text-[#C2AEB5]'
                                }`}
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
                          className="pointer-events-none hidden lg:group-hover:flex items-center gap-2 fixed left-[78px] -mt-8 z-50 px-2.5 py-1.5 rounded-md bg-[#672039] text-white dark:bg-[#F4EDEF] dark:text-[#211B1E] text-xs font-medium shadow-md whitespace-nowrap"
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
                      <div className="ml-4 pl-3 border-l border-[#EADFDA] dark:border-[#493740] space-y-0.5 py-0.5">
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
                                  ? 'bg-[#852C49] text-white dark:bg-[#49323C] dark:text-[#F4EDEF]'
                                  : 'text-[#4B2635] hover:bg-[#EAD5D5] hover:text-[#35272D] dark:text-[#C2AEB5] dark:hover:bg-[#382B32] dark:hover:text-[#F4EDEF]'
                              }`}
                            >
                              {isSubActive && (
                                <span
                                  aria-hidden="true"
                                  className="absolute left-0 top-1 bottom-1 w-[3px] rounded-full bg-[#C5A16D] dark:bg-[#D49AA8]"
                                />
                              )}
                              <SubIcon className={`h-3.5 w-3.5 shrink-0 ${isSubActive ? 'text-white dark:text-[#D49AA8]' : 'text-[#4B2635] dark:text-[#C2AEB5]'}`} />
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
    <div className="min-h-screen flex portal-canvas bg-[#FAF3F0] text-[#35272D] dark:bg-[#211B1E] dark:text-[#F4EDEF]">
      {/* Skip to content link preserved from original portal */}
      <a
        href="#main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#76263F] dark:focus:bg-[#D49AA8] focus:text-white dark:focus:text-[#211B1E] focus:rounded-lg focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className={`hidden lg:flex flex-col shrink-0 h-screen sticky top-0 border-r border-[#EADFDA] dark:border-[#493740] bg-[#F5E9E7] dark:bg-[#292126] transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div
          className={`h-16 flex items-center bg-[#672039] dark:bg-[#292126] border-b border-[#672039] dark:border-[#493740] ${
            sidebarCollapsed ? 'justify-center px-3' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            title={sidebarCollapsed ? businessName : undefined}
            className="flex items-center gap-2.5 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-white dark:focus-visible:outline-[#D49AA8] rounded-md"
          >
            <BrandCrest size={34} />
            {!sidebarCollapsed && (
              <span className="font-serif-brand text-[19px] font-semibold tracking-tight text-white dark:text-[#F4EDEF] whitespace-nowrap truncate">
                {businessName}
              </span>
            )}
          </button>
        </div>

        {renderNavList(false)}

        <div className="p-3 border-t border-[#EADFDA] dark:border-[#493740]">
          <button
            type="button"
            onClick={onToggleSidebar}
            className={`w-full flex items-center ${
              sidebarCollapsed ? 'justify-center' : 'justify-between'
            } px-2.5 py-2 rounded-lg text-xs font-medium text-[#4B2635] hover:bg-[#EAD5D5] hover:text-[#35272D] dark:text-[#C2AEB5] dark:hover:bg-[#382B32] dark:hover:text-[#F4EDEF] transition-colors`}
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
            className="fixed inset-0 bg-[#211B1E]/55 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] bg-[#F5E9E7] dark:bg-[#292126] border-r border-[#EADFDA] dark:border-[#493740] flex flex-col">
            <div className="h-16 flex items-center justify-between px-4 bg-[#672039] dark:bg-[#292126] border-b border-[#672039] dark:border-[#493740]">
              <div className="flex items-center gap-2.5">
                <BrandCrest size={32} />
                <span className="font-serif-brand text-[18px] font-semibold text-white dark:text-[#F4EDEF]">
                  {businessName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-md text-white/85 hover:bg-white/15 dark:text-[#C2AEB5] dark:hover:bg-[#382B32]"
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
        <header className="h-16 shrink-0 bg-white dark:bg-[#292126]/95 backdrop-blur-sm border-b border-[#EADFDA] dark:border-[#493740] px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30">
          {/* Left: Mobile Trigger + Dynamic Page Title & Breadcrumb */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 sm:-ml-2 rounded-lg text-[#4B2635] hover:bg-[#F5E9E7] dark:text-[#C2AEB5] dark:hover:bg-[#382B32] shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0 flex flex-col justify-center">
              <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-[11px] text-[#786A70] dark:text-[#C2AEB5] min-w-0">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="hover:text-[#35272D] dark:hover:text-[#F4EDEF] transition-colors flex items-center shrink-0"
                  aria-label="Dashboard home"
                >
                  <Home className="h-3 w-3" />
                </button>
                <ChevronRight className="h-3 w-3 text-[#C5A16D] dark:text-[#B98291] shrink-0" />
                <span className="truncate">{currentSection}</span>
                {subBreadcrumb && (
                  <>
                    <ChevronRight className="h-3 w-3 text-[#C5A16D] dark:text-[#B98291] shrink-0" />
                    <button
                      type="button"
                      onClick={onClearSubBreadcrumb}
                      className="hover:text-[#35272D] dark:hover:text-[#F4EDEF] transition-colors truncate"
                    >
                      {ROUTE_TITLES[activeRoute]}
                    </button>
                  </>
                )}
              </nav>
              <div className="text-[15px] font-display font-semibold text-[#35272D] dark:text-[#F4EDEF] leading-tight truncate max-w-[130px] sm:max-w-[220px] md:max-w-none">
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
              className="md:hidden p-1.5 sm:p-2 rounded-lg text-[#786A70] hover:bg-[#F5E9E7] hover:text-[#35272D] dark:text-[#C2AEB5] dark:hover:bg-[#382B32] dark:hover:text-[#F4EDEF] transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Global Quick-Search */}
            <div ref={searchContainerRef} className="relative hidden md:block w-56 lg:w-72">
              <Search className="h-3.5 w-3.5 text-[#786A70] dark:text-[#C2AEB5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                className="w-full pl-8 pr-12 py-1.5 text-xs rounded-lg bg-white dark:bg-[#382B32] border border-[#DCCBC8] dark:border-[#493740] text-[#35272D] dark:text-[#F4EDEF] placeholder:text-[#A39599] dark:placeholder:text-[#C2AEB5]/70 focus:outline-none focus:border-[#852C49] dark:focus:border-[#D49AA8] focus:bg-white dark:focus:bg-[#2D2429] transition-colors"
              />
              <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono-tabular text-[#786A70] dark:text-[#C2AEB5] bg-[#F8F0ED] dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] rounded">
                ⌘K
              </kbd>

              {searchFocused && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] shadow-xl p-2 z-50 max-h-80 overflow-y-auto text-xs">
                  {!hasAnySearchResults ? (
                    <div className="py-5 px-3 text-center text-[#786A70] dark:text-[#C2AEB5]">
                      No matches for &ldquo;{quickSearch}&rdquo;
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {quickSearchResults.routes.length > 0 && (
                        <div>
                          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#786A70] dark:text-[#C2AEB5]/80">
                            {quickSearch.trim() ? 'Pages' : 'Quick jump'}
                          </div>
                          {quickSearchResults.routes.map((r) => (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => handleJump(r.id)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-[#F5E9E7] dark:hover:bg-[#382B32] text-[#35272D] dark:text-[#F4EDEF]"
                            >
                              <span className="font-medium">{r.label}</span>
                              <span className="text-[11px] text-[#786A70] dark:text-[#C2AEB5]">{r.hint}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {quickSearchResults.appointments.length > 0 && (
                        <div>
                          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#786A70] dark:text-[#C2AEB5]/80">
                            Appointments
                          </div>
                          {quickSearchResults.appointments.map((apt) => (
                            <button
                              key={apt.id}
                              type="button"
                              onClick={() => handleJump('appointments', apt.code)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-[#F5E9E7] dark:hover:bg-[#382B32]"
                            >
                              <span className="truncate">
                                <span className="font-mono-tabular font-medium text-[#852C49] dark:text-[#D49AA8] mr-1.5">
                                  {apt.code}
                                </span>
                                <span className="text-[#35272D] dark:text-[#F4EDEF]">{apt.clientName}</span>
                              </span>
                              <span className="text-[11px] text-[#786A70] dark:text-[#C2AEB5] shrink-0 ml-2">{apt.stylist}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {quickSearchResults.clients.length > 0 && (
                        <div>
                          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#786A70] dark:text-[#C2AEB5]/80">
                            Customers
                          </div>
                          {quickSearchResults.clients.map((cli) => (
                            <button
                              key={cli.id}
                              type="button"
                              onClick={() => handleJump('clients', cli.name)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-[#F5E9E7] dark:hover:bg-[#382B32]"
                            >
                              <span className="font-medium text-[#35272D] dark:text-[#F4EDEF]">{cli.name}</span>
                              <span className="font-mono-tabular text-[11px] text-[#786A70] dark:text-[#C2AEB5]">{cli.mobile}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {quickSearchResults.services.length > 0 && (
                        <div>
                          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#786A70] dark:text-[#C2AEB5]/80">
                            Services
                          </div>
                          {quickSearchResults.services.map((srv) => (
                            <button
                              key={srv.id}
                              type="button"
                              onClick={() => handleJump('services', srv.name)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-[#F5E9E7] dark:hover:bg-[#382B32]"
                            >
                              <span className="font-medium text-[#35272D] dark:text-[#F4EDEF]">{srv.name}</span>
                              <span className="font-mono-tabular text-[11px] text-[#786A70] dark:text-[#C2AEB5]">
                                ₹{srv.price.toLocaleString('en-IN')}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {quickSearchResults.staff.length > 0 && (
                        <div>
                          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#786A70] dark:text-[#C2AEB5]/80">
                            Staff
                          </div>
                          {quickSearchResults.staff.map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => handleJump('staff', st.name)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-[#F5E9E7] dark:hover:bg-[#382B32]"
                            >
                              <span className="font-medium text-[#35272D] dark:text-[#F4EDEF]">{st.name}</span>
                              <span className="text-[11px] text-[#786A70] dark:text-[#C2AEB5]">{st.roleTitle}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {quickSearchResults.inventory.length > 0 && (
                        <div>
                          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#786A70] dark:text-[#C2AEB5]/80">
                            Inventory
                          </div>
                          {quickSearchResults.inventory.map((inv) => (
                            <button
                              key={inv.id}
                              type="button"
                              onClick={() => handleJump('inventory', inv.name)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-[#F5E9E7] dark:hover:bg-[#382B32]"
                            >
                              <span className="font-medium text-[#35272D] dark:text-[#F4EDEF] truncate mr-2">
                                {inv.name}
                              </span>
                              <span className="font-mono-tabular text-[11px] text-[#786A70] dark:text-[#C2AEB5] shrink-0">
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
              className="inline-flex items-center justify-center gap-1.5 h-8 w-8 sm:h-auto sm:w-auto sm:px-3.5 sm:py-1.5 rounded-lg text-xs font-semibold bg-[#76263F] hover:bg-[#4B2635] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] transition-colors whitespace-nowrap shrink-0 shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#76263F] dark:focus-visible:outline-[#D49AA8]"
            >
              <Plus className="h-4 w-4 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span className="hidden sm:inline">New Appointment</span>
            </button>

            <button
              type="button"
              onClick={onOpenShortcutsModal}
              title="Keyboard shortcuts (?)"
              aria-label="Keyboard shortcuts"
              className="hidden xl:inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium text-[#35272D] hover:bg-[#F5E9E7] hover:text-[#4B2635] dark:text-[#C2AEB5] dark:hover:bg-[#382B32] dark:hover:text-[#F4EDEF] transition-colors whitespace-nowrap"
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
                className="relative p-1.5 sm:p-2 rounded-lg text-[#35272D] hover:bg-[#F5E9E7] hover:text-[#4B2635] dark:text-[#C2AEB5] dark:hover:bg-[#382B32] dark:hover:text-[#F4EDEF] transition-colors"
              >
                <Bell className="h-4 w-4" />
                {totalNotifications > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#C5A16D] text-white dark:bg-[#E3B36F] dark:text-[#211B1E] text-[10px] font-mono-tabular font-semibold flex items-center justify-center">
                    {totalNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 max-w-80 rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] shadow-lg p-3 z-40">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#EADFDA] dark:border-[#493740]">
                    <span className="text-xs font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                      Attention needed
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#786A70] hover:text-[#35272D] dark:text-[#C2AEB5] dark:hover:text-[#F4EDEF]"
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
                      className="w-full text-left p-2.5 rounded-lg bg-[#F8F0ED] dark:bg-[#382B32] hover:bg-[#F5E9E7] dark:hover:bg-[#49323C] transition-colors flex items-start gap-2.5"
                    >
                      <AlertTriangle className="h-4 w-4 text-[#A47739] dark:text-[#E3B36F] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-[#35272D] dark:text-[#F4EDEF]">
                          {appointmentAttentionCount} Website requests waiting
                        </div>
                        <div className="text-[#786A70] dark:text-[#C2AEB5] mt-0.5">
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
                      className="w-full text-left p-2.5 rounded-lg bg-[#F8F0ED] dark:bg-[#382B32] hover:bg-[#F5E9E7] dark:hover:bg-[#49323C] transition-colors flex items-start gap-2.5"
                    >
                      <Package className="h-4 w-4 text-[#A65B42] dark:text-[#E3B36F] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-[#35272D] dark:text-[#F4EDEF]">
                          {lowStockItems.length} products at or below alert level
                        </div>
                        <div className="text-[#786A70] dark:text-[#C2AEB5] mt-0.5">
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
              className="p-1.5 sm:p-2 rounded-lg text-[#35272D] hover:bg-[#F5E9E7] hover:text-[#4B2635] dark:text-[#C2AEB5] dark:hover:bg-[#382B32] dark:hover:text-[#F4EDEF] transition-colors"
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
                className="flex items-center gap-2 p-0.5 sm:pl-1.5 sm:pr-2.5 sm:py-1 rounded-full bg-[#F5E9E7] hover:bg-[#EAD5D5] dark:bg-[#382B32] dark:hover:bg-[#49323C] border border-[#EADFDA] dark:border-[#493740] transition-colors"
              >
                <span className="h-7 w-7 rounded-full bg-[#672039] text-white dark:bg-[#D49AA8] dark:text-[#211B1E] text-[11px] font-display font-semibold flex items-center justify-center shrink-0">
                  {profileInitial}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#35272D] dark:text-[#F4EDEF] whitespace-nowrap">
                  <span>{profileName}</span>
                  <span className="text-[#C5A16D] dark:text-[#B98291]" aria-hidden="true">
                    •
                  </span>
                  <span className="text-[#786A70] dark:text-[#C2AEB5]">Owner</span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#786A70] dark:text-[#C2AEB5] hidden sm:block shrink-0" />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  aria-label="Owner menu"
                  className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] shadow-[0_8px_24px_rgba(53,39,45,0.09)] dark:shadow-[0_8px_24px_rgba(15,10,13,0.35)] p-1.5 z-40"
                >
                  <div className="px-2.5 py-2 mb-1 border-b border-[#EADFDA] dark:border-[#493740]">
                    <div className="text-xs font-display font-semibold text-[#35272D] dark:text-[#F4EDEF] truncate">
                      {profileName} • Owner
                    </div>
                    <div className="text-[11px] text-[#786A70] dark:text-[#C2AEB5] truncate">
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
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#35272D] dark:text-[#F4EDEF] hover:bg-[#F5E9E7] dark:hover:bg-[#382B32] transition-colors"
                  >
                    <Settings className="h-3.5 w-3.5 text-[#786A70] dark:text-[#C2AEB5]" />
                    <span>Settings</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#A64F59] dark:text-[#E59AA2] hover:bg-[#F9EAEC] dark:hover:bg-[#3B2329] transition-colors"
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
          <div className="md:hidden bg-white dark:bg-[#292126] border-b border-[#EADFDA] dark:border-[#493740] px-3.5 py-2.5 space-y-2 z-20 shadow-sm">
            <div className="relative flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-[#786A70] dark:text-[#C2AEB5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={mobileSearchInputRef}
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search pages, clients, appointments..."
                aria-label="Mobile quick search"
                className="w-full min-h-[40px] pl-8 pr-3 py-2 text-xs rounded-lg bg-white dark:bg-[#382B32] border border-[#DCCBC8] dark:border-[#493740] text-[#35272D] dark:text-[#F4EDEF] placeholder:text-[#A39599] focus:outline-none focus:border-[#852C49]"
              />
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen(false);
                  setQuickSearch('');
                }}
                className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#786A70] hover:bg-[#F5E9E7] dark:text-[#C2AEB5] dark:hover:bg-[#382B32]"
                aria-label="Close mobile search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-1 text-xs">
              {!hasAnySearchResults ? (
                <div className="py-3 text-center text-[#786A70] dark:text-[#C2AEB5]">No matches for &ldquo;{quickSearch}&rdquo;</div>
              ) : (
                <>
                  {quickSearchResults.routes.map((r) => (
                    <button
                      key={`mob-r-${r.id}`}
                      type="button"
                      onClick={() => handleJump(r.id)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[#F5E9E7] dark:hover:bg-[#382B32]"
                    >
                      <span className="font-medium text-[#35272D] dark:text-[#F4EDEF]">{r.label}</span>
                      <span className="text-[11px] text-[#786A70] dark:text-[#C2AEB5]">{r.hint}</span>
                    </button>
                  ))}
                  {quickSearchResults.appointments.map((apt) => (
                    <button
                      key={`mob-a-${apt.id}`}
                      type="button"
                      onClick={() => handleJump('appointments', apt.code)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[#F5E9E7] dark:hover:bg-[#382B32]"
                    >
                      <span className="truncate mr-2 text-[#35272D] dark:text-[#F4EDEF]">{apt.code} · {apt.clientName}</span>
                      <span className="text-[11px] text-[#786A70] dark:text-[#C2AEB5] shrink-0">{apt.stylist}</span>
                    </button>
                  ))}
                  {quickSearchResults.clients.map((cli) => (
                    <button
                      key={`mob-c-${cli.id}`}
                      type="button"
                      onClick={() => handleJump('clients', cli.name)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[#F5E9E7] dark:hover:bg-[#382B32]"
                    >
                      <span className="truncate mr-2 text-[#35272D] dark:text-[#F4EDEF]">{cli.name}</span>
                      <span className="font-mono-tabular text-[11px] text-[#786A70] dark:text-[#C2AEB5] shrink-0">{cli.mobile}</span>
                    </button>
                  ))}
                  {quickSearchResults.services.map((srv) => (
                    <button
                      key={`mob-s-${srv.id}`}
                      type="button"
                      onClick={() => handleJump('services', srv.name)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[#F5E9E7] dark:hover:bg-[#382B32]"
                    >
                      <span className="truncate mr-2 text-[#35272D] dark:text-[#F4EDEF]">{srv.name}</span>
                      <span className="font-mono-tabular text-[11px] text-[#786A70] dark:text-[#C2AEB5] shrink-0">₹{srv.price.toLocaleString('en-IN')}</span>
                    </button>
                  ))}
                  {quickSearchResults.staff.map((st) => (
                    <button
                      key={`mob-st-${st.id}`}
                      type="button"
                      onClick={() => handleJump('staff', st.name)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[#F5E9E7] dark:hover:bg-[#382B32]"
                    >
                      <span className="truncate mr-2 text-[#35272D] dark:text-[#F4EDEF]">{st.name}</span>
                      <span className="text-[11px] text-[#786A70] dark:text-[#C2AEB5] shrink-0">{st.roleTitle}</span>
                    </button>
                  ))}
                  {quickSearchResults.inventory.map((inv) => (
                    <button
                      key={`mob-inv-${inv.id}`}
                      type="button"
                      onClick={() => handleJump('inventory', inv.name)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[#F5E9E7] dark:hover:bg-[#382B32]"
                    >
                      <span className="truncate mr-2 text-[#35272D] dark:text-[#F4EDEF]">{inv.name}</span>
                      <span className="text-[11px] text-[#786A70] dark:text-[#C2AEB5] shrink-0">{inv.inStock} {inv.unit}</span>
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
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 px-3.5 py-2 rounded-lg bg-[#672039] text-white dark:bg-[#382B32] dark:text-[#F4EDEF] dark:border dark:border-[#493740] shadow-lg text-xs font-medium flex items-center gap-2">
          <kbd className="px-1.5 py-0.5 rounded bg-white/15 dark:bg-[#211B1E]/60 font-mono-tabular">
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
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 px-4 py-2.5 rounded-xl bg-[#672039] text-white dark:bg-[#382B32] dark:text-[#F4EDEF] dark:border dark:border-[#493740] shadow-xl text-xs font-medium flex items-center gap-2.5 sm:max-w-sm"
        >
          <span className="h-2 w-2 rounded-full bg-[#C5A16D] dark:bg-[#D49AA8] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
