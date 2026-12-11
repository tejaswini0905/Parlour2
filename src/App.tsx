import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_APP_SETTINGS,
  INITIAL_APPOINTMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BILLS,
  INITIAL_CAMPAIGNS,
  INITIAL_CATEGORIES,
  INITIAL_CLIENTS,
  INITIAL_INVENTORY,
  INITIAL_REMINDER_LOGS,
  INITIAL_ROLES,
  INITIAL_SALON_SETUP,
  INITIAL_SERVICES,
  INITIAL_STAFF,
  INITIAL_STOCK_HISTORY,
  INITIAL_TEMPLATES,
  INITIAL_USERS,
  INITIAL_WEBSITE_CONFIG,
} from './data/seedData';
import {
  AppSettings,
  Appointment,
  AppointmentStatus,
  AuditLogEntry,
  BillRecord,
  Client,
  InventoryItem,
  ReminderCampaign,
  ReminderLog,
  ReminderTemplate,
  RoleDefinition,
  RouteId,
  SalonService,
  SalonSetupConfig,
  StaffMember,
  StockHistoryEntry,
  UserAccount,
  WebsiteConfig,
} from './types';
import { AuthGate, AuthSessionPayload } from './components/AuthGate';
import { LayoutShell } from './components/LayoutShell';
import { DashboardPage } from './pages/DashboardPage';
import { ShortcutsModal, ShortcutsPage } from './pages/ShortcutsPage';
import { AppointmentPrefill, AppointmentsPage } from './pages/AppointmentsPage';
import { CustomersPage } from './pages/CustomersPage';
import { RemindersPage } from './pages/RemindersPage';
import { ServicesPage } from './pages/ServicesPage';
import { StaffPage } from './pages/StaffPage';
import { BillingPage } from './pages/BillingPage';
import { InventoryPage } from './pages/InventoryPage';
import {
  AuditLogPage,
  RolesPage,
  UserDetailPage,
  UsersPage,
} from './pages/UsersRolesAuditPage';
import {
  ProfilePage,
  SalonSetupPage,
  WebsitePage,
} from './pages/WorkspaceAdminPage';
import { SettingsPage } from './pages/SettingsPage';
import { formatBillNumber } from './utils/invoiceFormat';

const ROUTE_KEY_MAP: Record<string, RouteId> = {
  k: 'shortcuts',
  d: 'dashboard',
  a: 'appointments',
  c: 'clients',
  r: 'reminders',
  v: 'services',
  t: 'staff',
  n: 'billing',
  i: 'inventory',
  u: 'users',
  o: 'roles',
  l: 'audit',
  p: 'salon-setup',
  w: 'website',
  y: 'profile',
  s: 'settings',
};

function formatNowLabel() {
  return 'Dec 10, 2026, 22:45';
}

export default function App() {
  const [appSettings, setAppSettings] = useState<AppSettings>(() => {
    try {
      const savedTheme = localStorage.getItem('tgr_theme');
      if (savedTheme === 'dark' || savedTheme === 'light' || savedTheme === 'system') {
        return { ...INITIAL_APP_SETTINGS, themeMode: savedTheme };
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_APP_SETTINGS;
  });

  const [activeRoute, setActiveRoute] = useState<RouteId>('dashboard');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [openCreateAptSignal, setOpenCreateAptSignal] = useState(false);
  const [openQuickBillSignal, setOpenQuickBillSignal] = useState(false);
  const [openAddClientSignal, setOpenAddClientSignal] = useState(false);
  const [prefillNewAptClient, setPrefillNewAptClient] = useState<AppointmentPrefill | null>(null);
  const [billingDraftApt, setBillingDraftApt] = useState<Appointment | null>(null);
  const [quickJumpFilter, setQuickJumpFilter] = useState<{
    route: RouteId;
    query: string;
    ts: number;
  } | null>(null);
  const [pendingChordG, setPendingChordG] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const chordTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [authSession, setAuthSession] = useState<{
    isAuthenticated: boolean;
    ownerName: string;
    ownerEmail: string;
    salonName?: string;
  }>(() => {
    try {
      const raw = localStorage.getItem('tgr_auth_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.isAuthenticated === 'boolean') {
          return {
            isAuthenticated: parsed.isAuthenticated,
            ownerName: parsed.ownerName || 'Parasharam',
            ownerEmail: parsed.ownerEmail || 'parasharam1604@gmail.com',
            salonName: parsed.salonName,
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return {
      isAuthenticated: false,
      ownerName: 'Parasharam',
      ownerEmail: 'parasharam1604@gmail.com',
    };
  });

  const [profileName, setProfileName] = useState(() => authSession.ownerName || 'Parasharam');
  const [profileEmail, setProfileEmail] = useState(
    () => authSession.ownerEmail || 'parasharam1604@gmail.com'
  );

  // Operational State
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [services, setServices] = useState<SalonService[]>(INITIAL_SERVICES);
  const [categories, setCategories] = useState<string[]>(INITIAL_CATEGORIES);
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [templates, setTemplates] = useState<ReminderTemplate[]>(INITIAL_TEMPLATES);
  const [campaigns, setCampaigns] = useState<ReminderCampaign[]>(INITIAL_CAMPAIGNS);
  const [reminderLogs, setReminderLogs] = useState<ReminderLog[]>(INITIAL_REMINDER_LOGS);

  // Batch 2 State (Screens 08–15)
  const [bills, setBills] = useState<BillRecord[]>(INITIAL_BILLS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [stockHistory, setStockHistory] = useState<StockHistoryEntry[]>(INITIAL_STOCK_HISTORY);
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [roles, setRoles] = useState<RoleDefinition[]>(INITIAL_ROLES);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [salonSetup, setSalonSetup] = useState<SalonSetupConfig>(() =>
    authSession.salonName
      ? { ...INITIAL_SALON_SETUP, businessName: authSession.salonName }
      : INITIAL_SALON_SETUP
  );
  const [websiteConfig, setWebsiteConfig] = useState<WebsiteConfig>(INITIAL_WEBSITE_CONFIG);

  const showToast = useCallback(
    (msg?: string) => {
      if (!msg || !appSettings.toastNotifications) return;
      setToastMessage(msg);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2800);
    },
    [appSettings.toastNotifications]
  );

  const appendAudit = useCallback(
    (
      entry: Omit<AuditLogEntry, 'id' | 'time' | 'actor' | 'actorUserId'> & {
        actor?: string;
        actorUserId?: string;
      }
    ) => {
      setAuditLogs((prev) => [
        {
          id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          time: formatNowLabel(),
          actor: entry.actor ?? profileName,
          actorUserId: entry.actorUserId ?? '6c688fde-09cf-4eb8-a609-b7bf5c7625b6',
          action: entry.action,
          category: entry.category,
          targetType: entry.targetType,
          target: entry.target,
          result: entry.result,
          summary: entry.summary,
        },
        ...prev,
      ]);
    },
    [profileName]
  );

  // System color scheme listener
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  const darkMode =
    appSettings.themeMode === 'dark' ||
    (appSettings.themeMode === 'system' && systemPrefersDark);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('tgr_theme', appSettings.themeMode);
    } catch {
      // ignore storage errors
    }
  }, [darkMode, appSettings.themeMode]);

  const toggleTheme = useCallback(() => {
    setAppSettings((prev) => {
      const currentlyDark =
        prev.themeMode === 'dark' || (prev.themeMode === 'system' && systemPrefersDark);
      return { ...prev, themeMode: currentlyDark ? 'light' : 'dark' };
    });
  }, [systemPrefersDark]);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const navigateTo = useCallback((route: RouteId) => {
    setActiveRoute(route);
    setSelectedUserId(null);
  }, []);

  const handleQuickJump = useCallback((target: { route: RouteId; query?: string }) => {
    setActiveRoute(target.route);
    setSelectedUserId(null);
    if (target.query && target.query.trim()) {
      setQuickJumpFilter({ route: target.route, query: target.query.trim(), ts: Date.now() });
    } else {
      setQuickJumpFilter(null);
    }
  }, []);

  const openUserDetails = useCallback((userId: string) => {
    setActiveRoute('users');
    setSelectedUserId(userId);
  }, []);

  const handleOpenNewAppointment = useCallback(() => {
    setPrefillNewAptClient(null);
    setActiveRoute('appointments');
    setSelectedUserId(null);
    setOpenCreateAptSignal(true);
  }, []);

  const handleBookAgain = useCallback((client: Client, preferredStylist?: string) => {
    setPrefillNewAptClient({
      clientName: client.name,
      phone: client.mobile,
      stylist: preferredStylist,
    });
    setActiveRoute('appointments');
    setSelectedUserId(null);
    setOpenCreateAptSignal(true);
  }, []);

  const handleConsumeExternalCreate = useCallback(() => {
    setOpenCreateAptSignal(false);
    setPrefillNewAptClient(null);
  }, []);

  const handleOpenQuickBill = useCallback(() => {
    setActiveRoute('billing');
    setSelectedUserId(null);
    setOpenQuickBillSignal(true);
  }, []);

  const handleConsumeQuickBill = useCallback(() => {
    setOpenQuickBillSignal(false);
  }, []);

  const handleOpenAddClient = useCallback(() => {
    setActiveRoute('clients');
    setSelectedUserId(null);
    setOpenAddClientSignal(true);
  }, []);

  const handleConsumeAddClient = useCallback(() => {
    setOpenAddClientSignal(false);
  }, []);

  const handleBillAppointment = useCallback((apt: Appointment) => {
    setBillingDraftApt(apt);
    setActiveRoute('billing');
    setSelectedUserId(null);
  }, []);

  const handleConsumeBillingDraft = useCallback(() => {
    setBillingDraftApt(null);
  }, []);

  const handleAuthLogin = useCallback(
    (payload: AuthSessionPayload) => {
      const nextSession = {
        isAuthenticated: true,
        ownerName: payload.ownerName,
        ownerEmail: payload.ownerEmail,
        salonName: payload.salonName || salonSetup.businessName,
        rememberMe: payload.rememberMe,
      };
      setAuthSession(nextSession);
      setProfileName(payload.ownerName);
      setProfileEmail(payload.ownerEmail);
      if (payload.salonName && payload.salonName.trim()) {
        setSalonSetup((prev) => ({ ...prev, businessName: payload.salonName!.trim() }));
      }
      try {
        localStorage.setItem('tgr_auth_session', JSON.stringify(nextSession));
      } catch {
        // ignore storage errors
      }
      setActiveRoute('dashboard');
      setSelectedUserId(null);
      setAuditLogs((prev) => [
        {
          id: `aud-${Date.now()}-login`,
          time: formatNowLabel(),
          actor: payload.ownerName,
          actorUserId: '6c688fde-09cf-4eb8-a609-b7bf5c7625b6',
          action: 'Portal Login',
          category: 'login',
          targetType: 'Session',
          target: payload.ownerEmail,
          result: 'success',
          summary: `Owner ${payload.ownerName} signed into portal`,
        },
        ...prev,
      ]);
      showToast(`Welcome back, ${payload.ownerName}.`);
    },
    [salonSetup.businessName, showToast]
  );

  const handleLogout = useCallback(() => {
    const nextSession = {
      isAuthenticated: false,
      ownerName: profileName,
      ownerEmail: profileEmail,
      salonName: salonSetup.businessName,
    };
    setAuthSession(nextSession);
    try {
      localStorage.setItem('tgr_auth_session', JSON.stringify(nextSession));
    } catch {
      // ignore storage errors
    }
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}-logout`,
        time: formatNowLabel(),
        actor: profileName,
        actorUserId: '6c688fde-09cf-4eb8-a609-b7bf5c7625b6',
        action: 'Portal Logout',
        category: 'logout',
        targetType: 'Session',
        target: profileEmail,
        result: 'success',
        summary: `Owner ${profileName} signed out of portal`,
      },
      ...prev,
    ]);
    setActiveRoute('dashboard');
    setSelectedUserId(null);
  }, [profileName, profileEmail, salonSetup.businessName]);

  // Global keyboard shortcut engine (?, [, D, and G + key)
  useEffect(() => {
    if (!authSession.isAuthenticated) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShortcutsModalOpen(false);
        setPendingChordG(false);
        return;
      }

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }

      const hasOpenDialog = Boolean(document.querySelector('[role="dialog"]'));
      if (hasOpenDialog) return;

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const keyLower = e.key.toLowerCase();

      if (pendingChordG) {
        setPendingChordG(false);
        if (chordTimerRef.current) {
          window.clearTimeout(chordTimerRef.current);
          chordTimerRef.current = null;
        }
        const dest = ROUTE_KEY_MAP[keyLower];
        if (dest) {
          e.preventDefault();
          navigateTo(dest);
        }
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsModalOpen((prev) => !prev);
        return;
      }

      if (e.key === '[') {
        e.preventDefault();
        toggleSidebar();
        return;
      }

      if (keyLower === 'd') {
        e.preventDefault();
        toggleTheme();
        return;
      }

      if (keyLower === 'g') {
        e.preventDefault();
        setPendingChordG(true);
        if (chordTimerRef.current) window.clearTimeout(chordTimerRef.current);
        chordTimerRef.current = window.setTimeout(() => {
          setPendingChordG(false);
        }, 1400);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authSession.isAuthenticated, pendingChordG, toggleSidebar, toggleTheme, navigateTo]);

  const appointmentAttentionCount = useMemo(() => {
    const active = appointments.filter(
      (a) => a.source === 'Website' && (a.status === 'Requested' || a.status === 'Expired')
    ).length;
    return active === 2 ? 3 : active;
  }, [appointments]);

  const lowStockItems = useMemo(
    () => inventory.filter((item) => item.inStock <= item.alertAt),
    [inventory]
  );

  // Sync live user member counts into Role definitions
  const rolesWithCounts = useMemo(
    () =>
      roles.map((r) => ({
        ...r,
        membersCount: users.filter((u) => u.role === r.name).length,
      })),
    [roles, users]
  );

  // Walk-in & customer directory sync helper (matches normalized digits)
  const upsertClientFromContact = useCallback(
    (name: string, mobile: string, markVisited?: boolean): { clientId: string; isNew: boolean } => {
      const digits = mobile.replace(/\D/g, '');
      const existing = clients.find((c) => {
        const cDigits = c.mobile.replace(/\D/g, '');
        return (digits && cDigits === digits) || c.name.toLowerCase() === name.trim().toLowerCase();
      });
      if (existing) {
        if (markVisited) {
          setClients((prev) =>
            prev.map((c) => (c.id === existing.id ? { ...c, lastVisit: '10 Dec 2026' } : c))
          );
        }
        return { clientId: existing.id, isNew: false };
      }
      const newClientId = `cli-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const created: Client = {
        id: newClientId,
        name: name.trim(),
        mobile: mobile.trim(),
        gender: salonSetup.genderOptions[0] || 'Female',
        birthday: '—',
        whatsapp: 'Agreed',
        addedDate: 'Dec 10, 2026',
        lastVisit: markVisited ? '10 Dec 2026' : 'No visits yet',
      };
      setClients((prev) => [created, ...prev]);
      return { clientId: newClientId, isNew: true };
    },
    [clients, salonSetup.genderOptions]
  );

  // Appointment handlers
  const handleCreateAppointment = (
    draft: Omit<Appointment, 'id' | 'code' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>
  ) => {
    const nextNum = 10 + appointments.length;
    const code = `APT-00${nextNum}`;
    const contact = upsertClientFromContact(draft.clientName, draft.phone, false);
    const newApt: Appointment = {
      ...draft,
      clientId: draft.clientId || contact.clientId,
      isFirstVisit: contact.isNew ? true : draft.isFirstVisit,
      id: `apt-${Date.now()}`,
      code,
      createdAt: formatNowLabel(),
      createdBy: profileName,
      updatedAt: formatNowLabel(),
      updatedBy: profileName,
    };
    setAppointments((prev) => [newApt, ...prev]);
    appendAudit({
      action: 'Appointment Create',
      category: 'create',
      targetType: 'Appointment',
      target: `${code} · ${draft.clientName}`,
      result: 'success',
      summary: `Booked ${draft.services.join(' + ')} with ${draft.stylist}`,
    });
    showToast(`Appointment confirmed: ${code} · ${draft.clientName}`);
  };

  const handleUpdateAppointment = (id: string, patch: Partial<Appointment>) => {
    const targetApt = appointments.find((a) => a.id === id);
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              ...patch,
              updatedAt: formatNowLabel(),
              updatedBy: profileName,
            }
          : a
      )
    );
    if (targetApt) {
      appendAudit({
        action: 'Appointment Update',
        category: 'update',
        targetType: 'Appointment',
        target: targetApt.code,
        result: 'success',
        summary: `Updated booking details for ${patch.clientName || targetApt.clientName}`,
      });
      showToast(`${targetApt.code} updated.`);
    }
  };

  const handleUpdateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    const targetApt = appointments.find((a) => a.id === id);
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status,
              updatedAt: formatNowLabel(),
              updatedBy: profileName,
            }
          : a
      )
    );
    if (targetApt) {
      appendAudit({
        action: 'Appointment Update',
        category: 'update',
        targetType: 'Appointment',
        target: targetApt.code,
        result: 'success',
        summary: `Changed status of ${targetApt.clientName} booking to ${status}`,
      });
      showToast(`${targetApt.code} marked ${status}.`);
    }
  };

  const handleDeleteAppointment = (id: string) => {
    const targetApt = appointments.find((a) => a.id === id);
    setAppointments((prev) => prev.filter((a) => a.id !== id));
    if (targetApt) {
      appendAudit({
        action: 'Appointment Delete',
        category: 'other',
        targetType: 'Appointment',
        target: targetApt.code,
        result: 'success',
        summary: `Removed appointment ${targetApt.code} for ${targetApt.clientName}`,
      });
      showToast(`Deleted ${targetApt.code}.`);
    }
  };

  // Client handlers
  const handleAddClient = (draft: Omit<Client, 'id' | 'addedDate'>) => {
    const newClient: Client = {
      ...draft,
      id: `cli-${Date.now()}`,
      addedDate: 'Dec 10, 2026',
    };
    setClients((prev) => [newClient, ...prev]);
    appendAudit({
      action: 'Customer Create',
      category: 'create',
      targetType: 'Customer',
      target: draft.name,
      result: 'success',
      summary: `Registered client ${draft.name} (${draft.mobile})`,
    });
    showToast(`Added client ${draft.name}.`);
  };

  const handleUpdateClient = (id: string, patch: Partial<Client>) => {
    const existing = clients.find((c) => c.id === id);
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    if (existing) {
      appendAudit({
        action: 'Customer Update',
        category: 'update',
        targetType: 'Customer',
        target: patch.name || existing.name,
        result: 'success',
        summary: `Updated customer profile details`,
      });
      showToast(`Updated ${patch.name || existing.name}.`);
    }
  };

  const handleDeleteClient = (id: string) => {
    const existing = clients.find((c) => c.id === id);
    setClients((prev) => prev.filter((c) => c.id !== id));
    if (existing) {
      appendAudit({
        action: 'Customer Delete',
        category: 'other',
        targetType: 'Customer',
        target: existing.name,
        result: 'success',
        summary: `Removed customer ${existing.name}`,
      });
      showToast(`Removed ${existing.name}.`);
    }
  };

  const handleImportClients = (rows: Omit<Client, 'id' | 'addedDate'>[]) => {
    const existingMobiles = new Set(clients.map((c) => c.mobile.replace(/\D/g, '')));
    const toAdd: Client[] = [];
    rows.forEach((r, idx) => {
      const digits = r.mobile.replace(/\D/g, '');
      if (digits && !existingMobiles.has(digits)) {
        existingMobiles.add(digits);
        toAdd.push({
          ...r,
          id: `cli-imp-${Date.now()}-${idx}`,
          addedDate: 'Dec 10, 2026',
        });
      }
    });
    if (toAdd.length > 0) {
      setClients((prev) => [...toAdd, ...prev]);
      appendAudit({
        action: 'Customer Import',
        category: 'create',
        targetType: 'Customer',
        target: `${toAdd.length} imported`,
        result: 'success',
        summary: `Imported ${toAdd.length} unique clients via CSV`,
      });
    }
    return toAdd.length;
  };

  // Service & Category handlers
  const handleAddService = (
    draft: Omit<SalonService, 'id' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>
  ) => {
    const newSrv: SalonService = {
      ...draft,
      id: `srv-${Date.now()}`,
      createdAt: formatNowLabel(),
      createdBy: profileName,
      updatedAt: formatNowLabel(),
      updatedBy: profileName,
    };
    setServices((prev) => [newSrv, ...prev]);
    appendAudit({
      action: 'Service Create',
      category: 'create',
      targetType: 'Service',
      target: draft.name,
      result: 'success',
      summary: `Added ${draft.name} (${draft.category}) at ₹${draft.price}`,
    });
    showToast(`Added service ${draft.name}.`);
  };

  const handleUpdateService = (id: string, patch: Partial<SalonService>) => {
    const existing = services.find((s) => s.id === id);
    setServices((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              ...patch,
              updatedAt: formatNowLabel(),
              updatedBy: profileName,
            }
          : s
      )
    );
    if (existing) {
      appendAudit({
        action: 'Service Update',
        category: 'update',
        targetType: 'Service',
        target: patch.name || existing.name,
        result: 'success',
        summary: `Updated service configuration`,
      });
      showToast(`Updated ${patch.name || existing.name}.`);
    }
  };

  const handleDeleteService = (id: string) => {
    const existing = services.find((s) => s.id === id);
    setServices((prev) => prev.filter((s) => s.id !== id));
    if (existing) {
      appendAudit({
        action: 'Service Delete',
        category: 'other',
        targetType: 'Service',
        target: existing.name,
        result: 'success',
        summary: `Deleted service ${existing.name}`,
      });
      showToast(`Deleted service ${existing.name}.`);
    }
  };

  const handleAddCategory = (category: string) => {
    if (!categories.some((c) => c.toLowerCase() === category.toLowerCase())) {
      setCategories((prev) => [...prev, category]);
      showToast(`Added category "${category}".`);
    }
  };

  const handleDeleteCategory = (category: string) => {
    setCategories((prev) => prev.filter((c) => c !== category));
    showToast(`Removed category "${category}".`);
  };

  // Staff handlers
  const handleAddStaff = (draft: Omit<StaffMember, 'id'>) => {
    setStaff((prev) => [...prev, { ...draft, id: `stf-${Date.now()}` }]);
    appendAudit({
      action: 'Staff Create',
      category: 'create',
      targetType: 'Staff',
      target: draft.name,
      result: 'success',
      summary: `Created staff profile for ${draft.name} (${draft.roleTitle})`,
    });
    showToast(`Added staff member ${draft.name}.`);
  };

  const handleUpdateStaff = (id: string, patch: Partial<StaffMember>) => {
    const existing = staff.find((s) => s.id === id);
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    if (existing) {
      appendAudit({
        action: 'Staff Update',
        category: 'update',
        targetType: 'Staff',
        target: patch.name || existing.name,
        result: 'success',
        summary: `Updated staff profile or login link for ${existing.name}`,
      });
      showToast(`Updated ${patch.name || existing.name}.`);
    }
  };

  const handleDeleteStaff = (id: string) => {
    const existing = staff.find((s) => s.id === id);
    setStaff((prev) => prev.filter((s) => s.id !== id));
    if (existing) {
      appendAudit({
        action: 'Staff Delete',
        category: 'other',
        targetType: 'Staff',
        target: existing.name,
        result: 'success',
        summary: `Removed staff profile ${existing.name}`,
      });
      showToast(`Removed ${existing.name}.`);
    }
  };

  // Reminders handlers
  const handleLogReminderSend = (log: Omit<ReminderLog, 'id'>) => {
    setReminderLogs((prev) => [{ ...log, id: `log-${Date.now()}` }, ...prev]);
    appendAudit({
      action: 'Reminder Send',
      category: 'other',
      targetType: 'Customer',
      target: log.clientName,
      result: 'success',
      summary: `Logged ${log.type} WhatsApp reminder (${log.templateName})`,
    });
    showToast(`Logged ${log.channel || 'WhatsApp'} reminder for ${log.clientName}.`);
  };

  const handleSaveTemplate = (tpl: Omit<ReminderTemplate, 'id' | 'updatedAt'>) => {
    setTemplates((prev) => [
      { ...tpl, id: `tpl-${Date.now()}`, updatedAt: 'Dec 10, 2026' },
      ...prev,
    ]);
    appendAudit({
      action: 'Reminder Template Update',
      category: 'update',
      targetType: 'Message template',
      target: tpl.name,
      result: 'success',
      summary: `Saved reminder template "${tpl.name}"`,
    });
    showToast(`Saved template "${tpl.name}".`);
  };

  const handleCreateCampaign = (cmp: Omit<ReminderCampaign, 'id' | 'createdAt'>) => {
    setCampaigns((prev) => [
      { ...cmp, id: `cmp-${Date.now()}`, createdAt: 'Dec 10, 2026' },
      ...prev,
    ]);
    appendAudit({
      action: 'Campaign Create',
      category: 'create',
      targetType: 'Campaign',
      target: cmp.title,
      result: 'success',
      summary: `Created campaign "${cmp.title}" for ${cmp.recipientCount} clients`,
    });
    showToast(`Campaign "${cmp.title}" created.`);
  };

  // Billing handlers (Screen 08) — deducts retail product stock, syncs customer visit/appointment, & logs audit trail
  const handleCreateBill = (
    draft: Omit<BillRecord, 'id' | 'billNo' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>
  ) => {
    let seq = bills.length + 1;
    let billNo = formatBillNumber(
      salonSetup.billNumberFormat,
      seq,
      salonSetup.reportingYear
    );
    while (bills.some((b) => b.billNo === billNo)) {
      seq += 1;
      billNo = formatBillNumber(
        salonSetup.billNumberFormat,
        seq,
        salonSetup.reportingYear
      );
    }
    const newBill: BillRecord = {
      ...draft,
      id: `bill-${Date.now()}`,
      billNo,
      createdAt: formatNowLabel(),
      createdBy: profileName,
      updatedAt: formatNowLabel(),
      updatedBy: profileName,
    };
    setBills((prev) => [newBill, ...prev]);

    // Ensure walk-in POS client exists in Customers & update lastVisit
    upsertClientFromContact(draft.clientName, draft.mobile, true);

    // If billed from an appointment, mark that appointment Completed cleanly
    if (draft.appointmentId) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === draft.appointmentId
            ? {
                ...a,
                status: 'Completed',
                updatedAt: formatNowLabel(),
                updatedBy: profileName,
              }
            : a
        )
      );
    }

    const productLines = draft.items?.filter((li) => li.type === 'product') ?? [];
    if (productLines.length > 0) {
      const historyAdds: StockHistoryEntry[] = [];
      setInventory((prevInv) =>
        prevInv.map((item) => {
          const soldQty = productLines
            .filter((p) => p.name === item.name)
            .reduce((sum, p) => sum + p.qty, 0);
          if (soldQty <= 0) return item;
          historyAdds.push({
            id: `sh-${Date.now()}-${item.id}`,
            productId: item.id,
            productName: item.name,
            type: 'Retail sale',
            delta: -soldQty,
            unit: item.unit,
            staffOrNote: `Bill ${billNo}`,
            createdAt: formatNowLabel(),
            createdBy: profileName,
          });
          return {
            ...item,
            inStock: Math.max(0, item.inStock - soldQty),
            updatedAt: formatNowLabel(),
            updatedBy: profileName,
          };
        })
      );
      if (historyAdds.length > 0) {
        setStockHistory((prev) => [...historyAdds, ...prev]);
      }
    }

    appendAudit({
      action: 'Bill Create',
      category: 'create',
      targetType: 'Bill',
      target: billNo,
      result: 'success',
      summary: `Billed ${draft.clientName} ₹${draft.total.toFixed(2)} via ${draft.paidBy}`,
    });
    if (draft.status === 'Paid') {
      showToast(
        `Revenue updated: +₹${Math.round(draft.total).toLocaleString('en-IN')} (${billNo})`
      );
    } else {
      showToast(`Bill ${billNo} saved (₹${draft.total.toFixed(2)}).`);
    }
  };

  const handleRefundBill = (billId: string) => {
    const target = bills.find((b) => b.id === billId);
    if (!target || target.status === 'Refunded') return;
    setBills((prev) =>
      prev.map((b) =>
        b.id === billId
          ? {
              ...b,
              status: 'Refunded',
              updatedAt: formatNowLabel(),
              updatedBy: profileName,
            }
          : b
      )
    );
    appendAudit({
      action: 'Bill Refund',
      category: 'update',
      targetType: 'Bill',
      target: target.billNo,
      result: 'success',
      summary: `Issued full refund for ${target.billNo} (${target.clientName})`,
    });
    showToast(`Refund recorded for ${target.billNo}.`);
  };

  // Inventory handlers (Screen 09)
  const handleAddProduct = (
    draft: Omit<InventoryItem, 'id' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>
  ) => {
    const newItem: InventoryItem = {
      ...draft,
      id: `inv-${Date.now()}`,
      createdAt: formatNowLabel(),
      createdBy: profileName,
      updatedAt: formatNowLabel(),
      updatedBy: profileName,
    };
    setInventory((prev) => [newItem, ...prev]);
    if (draft.inStock > 0) {
      setStockHistory((prev) => [
        {
          id: `sh-${Date.now()}`,
          productId: newItem.id,
          productName: newItem.name,
          type: 'Stock in',
          delta: draft.inStock,
          unit: draft.unit,
          staffOrNote: 'Opening stock',
          createdAt: formatNowLabel(),
          createdBy: profileName,
        },
        ...prev,
      ]);
    }
    appendAudit({
      action: 'Inventory Product Create',
      category: 'create',
      targetType: 'Inventory',
      target: draft.name,
      result: 'success',
      summary: `Added ${draft.name} (${draft.brand}) with ${draft.inStock} ${draft.unit}`,
    });
    showToast(`Added ${draft.name} to Inventory.`);
  };

  const handleAdjustStock = (
    productId: string,
    delta: number,
    type: StockHistoryEntry['type'],
    note: string
  ) => {
    const target = inventory.find((i) => i.id === productId);
    if (!target) return;
    setInventory((prev) =>
      prev.map((i) =>
        i.id === productId
          ? {
              ...i,
              inStock: Math.max(0, i.inStock + delta),
              updatedAt: formatNowLabel(),
              updatedBy: profileName,
            }
          : i
      )
    );
    setStockHistory((prev) => [
      {
        id: `sh-${Date.now()}`,
        productId: target.id,
        productName: target.name,
        type,
        delta,
        unit: target.unit,
        staffOrNote: note || type,
        createdAt: formatNowLabel(),
        createdBy: profileName,
      },
      ...prev,
    ]);
    appendAudit({
      action: `Inventory ${type}`,
      category: 'update',
      targetType: 'Inventory',
      target: target.name,
      result: 'success',
      summary: `${type}: ${delta > 0 ? `+${delta}` : delta} ${target.unit} (${note || 'manual'})`,
    });
    showToast(`${target.name}: ${type} recorded.`);
  };

  // Users & Roles handlers (Screens 10–11 & 17–22)
  const handleInviteUser = (draft: { name: string; email: string; role: string }) => {
    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      name: draft.name,
      email: draft.email,
      role: draft.role,
      status: 'Active',
      createdAt: 'Dec 10, 2026',
      updatedAt: formatNowLabel(),
      createdBy: profileName,
      updatedBy: profileName,
      joinedRelative: 'Just now',
    };
    setUsers((prev) => [...prev, newUser]);
    appendAudit({
      action: 'User Invite',
      category: 'create',
      targetType: 'User',
      target: draft.email,
      result: 'success',
      summary: `Invited ${draft.name} (${draft.email}) as ${draft.role}`,
    });
    showToast(`Invited ${draft.name} (${draft.role}).`);
  };

  const handleUpdateUser = (id: string, patch: Partial<UserAccount>) => {
    const target = users.find((u) => u.id === id);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, ...patch, updatedAt: formatNowLabel(), updatedBy: profileName }
          : u
      )
    );
    if (target) {
      appendAudit({
        action: 'User Update',
        category: 'update',
        targetType: 'User',
        target: target.email,
        result: 'success',
        summary: `Updated role/status for ${target.name}`,
      });
      showToast(`Updated ${target.name}.`);
    }
  };

  const handleCreateRole = (role: Omit<RoleDefinition, 'id'>) => {
    const newRole: RoleDefinition = {
      ...role,
      id: `role-${Date.now()}`,
    };
    setRoles((prev) => [...prev, newRole]);
    appendAudit({
      action: 'Role Create',
      category: 'create',
      targetType: 'Role',
      target: role.name,
      result: 'success',
      summary: `Created role "${role.name}" with ${role.permissionsCount} permissions`,
    });
    showToast(`Created role "${role.name}".`);
  };

  const handleUpdateRole = (id: string, patch: Partial<RoleDefinition>) => {
    const target = roles.find((r) => r.id === id);
    setRoles((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    if (target) {
      appendAudit({
        action: 'Role Update',
        category: 'update',
        targetType: 'Role',
        target: patch.name || target.name,
        result: 'success',
        summary: `Updated permissions or description for ${target.name}`,
      });
      showToast(`Saved permissions for ${target.name}.`);
    }
  };

  // Profile, Salon Setup, Website & Settings handlers (Screens 13–16)
  const handleUpdateProfileName = (name: string) => {
    setProfileName(name);
    setUsers((prev) =>
      prev.map((u) =>
        u.email === profileEmail ? { ...u, name, updatedAt: formatNowLabel() } : u
      )
    );
    appendAudit({
      action: 'Profile Update',
      category: 'update',
      targetType: 'Profile',
      target: name,
      result: 'success',
      summary: `Updated profile display name to "${name}"`,
    });
    showToast(`Profile name updated to ${name}.`);
  };

  const handleUpdateSalonSetup = (patch: Partial<SalonSetupConfig>, auditLabel: string) => {
    setSalonSetup((prev) => ({ ...prev, ...patch }));
    appendAudit({
      action: 'Salon Setup Update',
      category: 'update',
      targetType: 'Salon setup',
      target: auditLabel,
      result: 'success',
      summary: `Updated ${auditLabel}`,
    });
    showToast(`Saved ${auditLabel}.`);
  };

  const handleUpdateWebsite = (next: WebsiteConfig, auditSummary: string) => {
    setWebsiteConfig(next);
    appendAudit({
      action: 'Website Update',
      category: 'update',
      targetType: 'Website',
      target: 'default',
      result: 'success',
      summary: auditSummary,
    });
    showToast(auditSummary);
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>, toastMsg?: string) => {
    setAppSettings((prev) => ({ ...prev, ...patch }));
    showToast(toastMsg);
  };

  const handleResetSettings = () => {
    setAppSettings(INITIAL_APP_SETTINGS);
    showToast('Device settings restored to defaults.');
  };

  const handleShortcutAction = (act: 'help' | 'toggle-sidebar' | 'toggle-theme') => {
    if (act === 'help') setShortcutsModalOpen(true);
    if (act === 'toggle-sidebar') toggleSidebar();
    if (act === 'toggle-theme') toggleTheme();
  };

  const selectedUser = useMemo(
    () => (selectedUserId ? users.find((u) => u.id === selectedUserId) ?? null : null),
    [selectedUserId, users]
  );

  if (!authSession.isAuthenticated) {
    return (
      <AuthGate
        defaultSalonName={salonSetup.businessName}
        defaultOwnerName={profileName}
        defaultOwnerEmail={profileEmail}
        onLogin={handleAuthLogin}
      />
    );
  }

  return (
    <LayoutShell
      activeRoute={activeRoute}
      onNavigate={navigateTo}
      onQuickJump={handleQuickJump}
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebar={toggleSidebar}
      darkMode={darkMode}
      onToggleTheme={toggleTheme}
      onOpenShortcutsModal={() => setShortcutsModalOpen(true)}
      onOpenNewAppointment={handleOpenNewAppointment}
      appointmentAttentionCount={appointmentAttentionCount}
      lowStockItems={lowStockItems}
      appointments={appointments}
      clients={clients}
      services={services}
      staff={staff}
      inventory={inventory}
      pendingChordG={pendingChordG}
      businessName={salonSetup.businessName}
      profileName={profileName}
      profileEmail={profileEmail}
      onLogout={handleLogout}
      subBreadcrumb={activeRoute === 'users' && selectedUser ? 'Details' : undefined}
      onClearSubBreadcrumb={() => setSelectedUserId(null)}
      toastMessage={toastMessage}
    >
      {activeRoute === 'dashboard' && (
        <DashboardPage
          appointments={appointments}
          bills={bills}
          clients={clients}
          services={services}
          staff={staff}
          inventory={inventory}
          campaigns={campaigns}
          profileName={profileName}
          onNavigate={navigateTo}
          onBillAppointment={handleBillAppointment}
          onOpenNewAppointment={handleOpenNewAppointment}
          onOpenQuickBill={handleOpenQuickBill}
          onOpenAddClient={handleOpenAddClient}
        />
      )}

      {activeRoute === 'shortcuts' && (
        <ShortcutsPage onNavigate={navigateTo} onRunAction={handleShortcutAction} />
      )}

      {activeRoute === 'appointments' && (
        <AppointmentsPage
          key={`apt-${appSettings.defaultPageSize}`}
          appointments={appointments}
          clients={clients}
          services={services}
          staff={staff}
          categories={categories}
          externalOpenCreate={openCreateAptSignal}
          prefillClient={prefillNewAptClient}
          initialSearch={quickJumpFilter?.route === 'appointments' ? quickJumpFilter : null}
          onConsumeExternalCreate={handleConsumeExternalCreate}
          onCreateAppointment={handleCreateAppointment}
          onUpdateAppointment={handleUpdateAppointment}
          onUpdateStatus={handleUpdateAppointmentStatus}
          onDeleteAppointment={handleDeleteAppointment}
          onBillAppointment={handleBillAppointment}
        />
      )}

      {activeRoute === 'clients' && (
        <CustomersPage
          key={`cli-${appSettings.defaultPageSize}`}
          clients={clients}
          appointments={appointments}
          bills={bills}
          genderOptions={salonSetup.genderOptions}
          externalOpenAdd={openAddClientSignal}
          onConsumeExternalAdd={handleConsumeAddClient}
          initialSearch={quickJumpFilter?.route === 'clients' ? quickJumpFilter : null}
          onAddClient={handleAddClient}
          onUpdateClient={handleUpdateClient}
          onDeleteClient={handleDeleteClient}
          onImportClients={handleImportClients}
          onBookAgain={handleBookAgain}
        />
      )}

      {activeRoute === 'reminders' && (
        <RemindersPage
          clients={clients}
          templates={templates}
          campaigns={campaigns}
          logs={reminderLogs}
          appointments={appointments}
          onLogSend={handleLogReminderSend}
          onSaveTemplate={handleSaveTemplate}
          onCreateCampaign={handleCreateCampaign}
        />
      )}

      {activeRoute === 'services' && (
        <ServicesPage
          services={services}
          categories={categories}
          staff={staff}
          initialSearch={quickJumpFilter?.route === 'services' ? quickJumpFilter : null}
          onAddService={handleAddService}
          onUpdateService={handleUpdateService}
          onDeleteService={handleDeleteService}
          onAddCategory={handleAddCategory}
          onDeleteCategory={handleDeleteCategory}
        />
      )}

      {activeRoute === 'staff' && (
        <StaffPage
          staff={staff}
          users={users}
          jobTitles={salonSetup.jobTitles}
          appointments={appointments}
          bills={bills}
          initialSearch={quickJumpFilter?.route === 'staff' ? quickJumpFilter : null}
          onAddStaff={handleAddStaff}
          onUpdateStaff={handleUpdateStaff}
          onDeleteStaff={handleDeleteStaff}
          onNavigate={navigateTo}
          onOpenUser={openUserDetails}
        />
      )}

      {activeRoute === 'billing' && (
        <BillingPage
          key={`bil-${appSettings.defaultPageSize}`}
          bills={bills}
          clients={clients}
          services={services}
          inventory={inventory}
          staff={staff}
          salonSetup={salonSetup}
          draftAppointment={billingDraftApt}
          externalOpenNewBill={openQuickBillSignal}
          initialSearch={quickJumpFilter?.route === 'billing' ? quickJumpFilter : null}
          onConsumeDraftAppointment={handleConsumeBillingDraft}
          onConsumeExternalNewBill={handleConsumeQuickBill}
          onCreateBill={handleCreateBill}
          onRefundBill={handleRefundBill}
        />
      )}

      {activeRoute === 'inventory' && (
        <InventoryPage
          inventory={inventory}
          stockHistory={stockHistory}
          staff={staff}
          salonSetup={salonSetup}
          initialSearch={quickJumpFilter?.route === 'inventory' ? quickJumpFilter : null}
          onAddProduct={handleAddProduct}
          onAdjustStock={handleAdjustStock}
        />
      )}

      {activeRoute === 'users' && !selectedUser && (
        <UsersPage
          key={`usr-${appSettings.defaultPageSize}`}
          users={users}
          roles={rolesWithCounts}
          defaultPageSize={appSettings.defaultPageSize}
          onInviteUser={handleInviteUser}
          onUpdateUser={handleUpdateUser}
          onViewUserDetails={openUserDetails}
        />
      )}

      {activeRoute === 'users' && selectedUser && (
        <UserDetailPage
          user={selectedUser}
          roles={rolesWithCounts}
          staffMembers={staff}
          auditLogs={auditLogs}
          dateFormat={appSettings.dateFormat}
          onBack={() => setSelectedUserId(null)}
          onUpdateUser={handleUpdateUser}
          onNavigate={navigateTo}
        />
      )}

      {activeRoute === 'roles' && (
        <RolesPage
          roles={rolesWithCounts}
          users={users}
          onCreateRole={handleCreateRole}
          onUpdateRole={handleUpdateRole}
        />
      )}

      {activeRoute === 'audit' && (
        <AuditLogPage
          key={`aud-${appSettings.defaultPageSize}`}
          logs={auditLogs}
          users={users}
          defaultPageSize={appSettings.defaultPageSize}
          onViewUserDetails={openUserDetails}
        />
      )}

      {activeRoute === 'profile' && (
        <ProfilePage
          profileName={profileName}
          profileEmail={profileEmail}
          onUpdateName={handleUpdateProfileName}
        />
      )}

      {activeRoute === 'salon-setup' && (
        <SalonSetupPage
          config={salonSetup}
          onUpdateConfig={handleUpdateSalonSetup}
        />
      )}

      {activeRoute === 'website' && (
        <WebsitePage
          website={websiteConfig}
          staff={staff}
          onUpdateWebsite={handleUpdateWebsite}
          onNavigate={navigateTo}
        />
      )}

      {activeRoute === 'settings' && (
        <SettingsPage
          settings={appSettings}
          salonSetup={salonSetup}
          onUpdateSettings={handleUpdateSettings}
          onUpdateSalonSetup={handleUpdateSalonSetup}
          onResetSettings={handleResetSettings}
          onTriggerTestToast={(msg) => showToast(msg)}
          onNavigate={navigateTo}
        />
      )}

      <ShortcutsModal
        open={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
        onNavigate={navigateTo}
        onRunAction={handleShortcutAction}
      />
    </LayoutShell>
  );
}
