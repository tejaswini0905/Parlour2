import { Fragment } from 'react';
import {
  BellRing,
  Building2,
  Calendar,
  Globe,
  HelpCircle,
  History,
  Keyboard,
  LayoutDashboard,
  Package,
  PanelLeft,
  Receipt,
  Scissors,
  Settings,
  ShieldCheck,
  SunMoon,
  UserCheck,
  UserCircle,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { SHORTCUT_LIST } from '../data/seedData';
import { RouteId, ShortcutDefinition } from '../types';

interface ShortcutsContentProps {
  onNavigate: (route: RouteId) => void;
  onRunAction: (actionId: 'help' | 'toggle-sidebar' | 'toggle-theme') => void;
  compact?: boolean;
}

function getShortcutIcon(sc: ShortcutDefinition) {
  if (sc.actionId === 'help') return HelpCircle;
  if (sc.actionId === 'toggle-sidebar') return PanelLeft;
  if (sc.actionId === 'toggle-theme') return SunMoon;
  switch (sc.route) {
    case 'shortcuts':
      return Keyboard;
    case 'dashboard':
      return LayoutDashboard;
    case 'appointments':
      return Calendar;
    case 'clients':
      return Users;
    case 'reminders':
      return BellRing;
    case 'services':
      return Scissors;
    case 'staff':
      return UserCheck;
    case 'billing':
      return Receipt;
    case 'inventory':
      return Package;
    case 'users':
      return UserCog;
    case 'roles':
      return ShieldCheck;
    case 'audit':
      return History;
    case 'salon-setup':
      return Building2;
    case 'website':
      return Globe;
    case 'profile':
      return UserCircle;
    case 'settings':
      return Settings;
    default:
      return Keyboard;
  }
}

function KeyCapSequence({ id, keys }: { id: string; keys: string[] }) {
  return (
    <span className="flex items-center gap-1.5 shrink-0">
      {keys.map((k, idx) => (
        <Fragment key={`${id}-${k}`}>
          {idx > 0 && <span className="text-[11px] font-medium text-stone-400">then</span>}
          <kbd className="min-w-[28px] h-7 inline-flex items-center justify-center px-2 text-xs font-mono-tabular font-semibold bg-[#FAF9F6] dark:bg-[#23201E] text-stone-900 dark:text-[#F4F1EE] border border-stone-200 dark:border-[#373330] border-b-2 rounded-md shadow-2xs">
            {k}
          </kbd>
        </Fragment>
      ))}
    </span>
  );
}

function ShortcutDirectory({
  onNavigate,
  onRunAction,
  compact = false,
}: ShortcutsContentProps) {
  const generalShortcuts = SHORTCUT_LIST.filter((s) => s.section === 'General');
  const goToShortcuts = SHORTCUT_LIST.filter((s) => s.section === 'Go to');

  const handleRowClick = (sc: ShortcutDefinition) => {
    if (sc.route) {
      onNavigate(sc.route);
    } else if (sc.actionId) {
      onRunAction(sc.actionId);
    }
  };

  if (compact) {
    const renderCompactGroup = (title: string, items: ShortcutDefinition[]) => (
      <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#262321] overflow-hidden">
        <div className="px-4 py-3 border-b border-stone-100 dark:border-[#262321] bg-[#FAF9F6] dark:bg-[#1D1B1A]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-[#A19B95]">
            {title}
          </h2>
        </div>
        <div className="divide-y divide-stone-100 dark:divide-[#262321]">
          {items.map((sc) => {
            const Icon = getShortcutIcon(sc);
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleRowClick(sc)}
                className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[#FAF9F6] dark:hover:bg-[#1E1C1B] transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 text-stone-500 dark:text-[#A19B95] shrink-0" />
                  <span className="text-sm text-stone-900 dark:text-[#F4F1EE] truncate">
                    {sc.label}
                  </span>
                </span>
                <KeyCapSequence id={sc.id} keys={sc.keys} />
              </button>
            );
          })}
        </div>
      </div>
    );

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {renderCompactGroup('General', generalShortcuts)}
        {renderCompactGroup('Go to', goToShortcuts)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* General Actions Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-[#A19B95]">
            General Actions
          </h2>
          <span className="text-xs text-stone-400 tabular-nums">
            {generalShortcuts.length} shortcuts
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {generalShortcuts.map((sc) => {
            const Icon = getShortcutIcon(sc);
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleRowClick(sc)}
                className="group rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-5 text-left flex items-center justify-between gap-3 sm:gap-4 hover:border-[#6B1D2F]/40 dark:hover:border-[#D9B679]/40 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="h-10 w-10 rounded-lg bg-[#FAF9F6] dark:bg-[#23201E] border border-stone-200 dark:border-[#342F2D] flex items-center justify-center text-[#6B1D2F] dark:text-[#D9B679] shrink-0">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE] group-hover:text-[#6B1D2F] dark:group-hover:text-[#D9B679] transition-colors truncate">
                      {sc.label}
                    </div>
                    <div className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
                      Instant command
                    </div>
                  </div>
                </div>
                <KeyCapSequence id={sc.id} keys={sc.keys} />
              </button>
            );
          })}
        </div>
      </section>

      {/* Navigation Chords Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-[#A19B95]">
            Go to Workspace
          </h2>
          <span className="text-xs text-stone-400 tabular-nums">
            {goToShortcuts.length} routes
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {goToShortcuts.map((sc) => {
            const Icon = getShortcutIcon(sc);
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleRowClick(sc)}
                className="group rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-5 text-left flex items-center justify-between gap-3 sm:gap-4 hover:border-[#6B1D2F]/40 dark:hover:border-[#D9B679]/40 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="h-10 w-10 rounded-lg bg-[#FAF9F6] dark:bg-[#23201E] border border-stone-200 dark:border-[#342F2D] flex items-center justify-center text-stone-600 dark:text-[#D5CEC7] group-hover:text-[#6B1D2F] dark:group-hover:text-[#D9B679] transition-colors shrink-0">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE] group-hover:text-[#6B1D2F] dark:group-hover:text-[#D9B679] transition-colors truncate">
                      {sc.label}
                    </div>
                    <div className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
                      Open screen
                    </div>
                  </div>
                </div>
                <KeyCapSequence id={sc.id} keys={sc.keys} />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function ShortcutsPage({
  onNavigate,
  onRunAction,
}: {
  onNavigate: (route: RouteId) => void;
  onRunAction: (actionId: 'help' | 'toggle-sidebar' | 'toggle-theme') => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-stone-900 dark:text-[#F5F5F4]">
          Shortcuts
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-[#A19B95]">
          Every keyboard shortcut and quick-launch command in the portal. Click any card or press its keys.
        </p>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
            Welcome back, Parasharam.
          </h2>
          <p className="mt-1 text-sm text-stone-500 dark:text-[#A19B95]">
            Press{' '}
            <kbd className="px-1.5 py-0.5 text-xs font-mono-tabular font-semibold bg-[#FAF9F6] dark:bg-[#23201E] border border-stone-200 dark:border-[#373330] border-b-2 rounded">
              ?
            </kbd>{' '}
            on any page to see this list again. Shortcuts don&apos;t fire while you&apos;re typing in
            a field or a dialog is open.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-[#A19B95]">
          <span>Chord prefix:</span>
          <kbd className="px-2 py-1 font-mono-tabular font-semibold bg-[#FAF9F6] dark:bg-[#23201E] border border-stone-200 dark:border-[#373330] border-b-2 rounded">
            G
          </kbd>
          <span>+ destination key</span>
        </div>
      </div>

      <ShortcutDirectory onNavigate={onNavigate} onRunAction={onRunAction} />
    </div>
  );
}

export function ShortcutsModal({
  open,
  onClose,
  onNavigate,
  onRunAction,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: RouteId) => void;
  onRunAction: (actionId: 'help' | 'toggle-sidebar' | 'toggle-theme') => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
    >
      <div className="w-[95vw] sm:w-full max-w-4xl max-h-[90vh] sm:max-h-[85vh] flex flex-col rounded-2xl bg-[#FAF9F6] dark:bg-[#121110] border border-stone-200 dark:border-[#2C2826] shadow-2xl overflow-hidden">
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-white dark:bg-[#171514] border-b border-stone-200 dark:border-[#262321] flex items-center justify-between gap-3">
          <div>
            <h2
              id="shortcuts-modal-title"
              className="text-lg font-display font-semibold text-stone-900 dark:text-[#F4F1EE]"
            >
              Keyboard Shortcuts
            </h2>
            <p className="text-xs text-stone-500 dark:text-[#A19B95]">
              Click any row or press its key sequence. Press Esc to close.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-100 dark:text-[#A19B95] dark:hover:bg-[#23201E] shrink-0"
            aria-label="Close shortcuts dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto">
          <ShortcutDirectory
            compact
            onNavigate={(r) => {
              onNavigate(r);
              onClose();
            }}
            onRunAction={(act) => {
              if (act !== 'help') {
                onRunAction(act);
              }
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
}
