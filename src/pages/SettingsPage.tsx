import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Building2,
  Check,
  Clock,
  Monitor,
  Moon,
  Paintbrush,
  Percent,
  RotateCcw,
  Save,
  Shield,
  SlidersHorizontal,
  Sun,
  Volume2,
} from 'lucide-react';
import { INITIAL_SALON_SETUP } from '../data/seedData';
import { AppSettings, RouteId, SalonSetupConfig } from '../types';
import { formatBillNumber } from '../utils/invoiceFormat';

interface SettingsPageProps {
  settings: AppSettings;
  salonSetup?: SalonSetupConfig;
  onUpdateSettings: (patch: Partial<AppSettings>, toastMessage?: string) => void;
  onUpdateSalonSetup?: (patch: Partial<SalonSetupConfig>, auditLabel: string) => void;
  onResetSettings: () => void;
  onTriggerTestToast: (message: string) => void;
  onNavigate: (route: RouteId) => void;
}

type SettingsTab = 'Salon & Preferences' | 'Appearance' | 'Application' | 'Notifications' | 'Security';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F] ${
        checked ? 'bg-[#6B1D2F] dark:bg-[#D9B679]' : 'bg-stone-300 dark:bg-[#3A3532]'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-150 ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export function SettingsPage({
  settings,
  salonSetup = INITIAL_SALON_SETUP,
  onUpdateSettings,
  onUpdateSalonSetup,
  onResetSettings,
  onTriggerTestToast,
  onNavigate,
}: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('Salon & Preferences');
  const [sessionsCleared, setSessionsCleared] = useState(false);

  // Staged drafts for grouped Salon & Preferences cards + sticky Save Changes bar
  const [draftBusinessName, setDraftBusinessName] = useState(salonSetup.businessName);
  const [draftInvoiceAddress, setDraftInvoiceAddress] = useState(salonSetup.invoiceAddress);
  const [draftReportingYear, setDraftReportingYear] = useState(salonSetup.reportingYear);
  const [draftOnlineBooking, setDraftOnlineBooking] = useState(salonSetup.onlineBookingEnabled);

  const [draftOpenTime, setDraftOpenTime] = useState(salonSetup.businessHours?.open || '10:00');
  const [draftCloseTime, setDraftCloseTime] = useState(salonSetup.businessHours?.close || '20:00');
  const [draftClosedDay, setDraftClosedDay] = useState(
    salonSetup.businessHours?.closedDay || 'Sunday'
  );
  const [draftSlotStepMin, setDraftSlotStepMin] = useState<15 | 30>(salonSetup.slotStepMin);
  const [draftBookUpToDays, setDraftBookUpToDays] = useState(salonSetup.bookUpToDays);
  const [draftMinNoticeMin, setDraftMinNoticeMin] = useState(salonSetup.minNoticeMin);
  const [draftHoldWebsiteRequestsMin, setDraftHoldWebsiteRequestsMin] = useState(
    salonSetup.holdWebsiteRequestsMin
  );

  const [draftChargeGst, setDraftChargeGst] = useState(salonSetup.chargeGst);
  const [draftGstin, setDraftGstin] = useState(salonSetup.gstin);
  const [draftBillFormat, setDraftBillFormat] = useState(salonSetup.billNumberFormat);
  const [draftMaxDiscountPct, setDraftMaxDiscountPct] = useState(salonSetup.maxStaffDiscountPct);

  const [draftSettings, setDraftSettings] = useState<AppSettings>(settings);
  const prevSettingsRef = useRef<AppSettings>(settings);

  useEffect(() => {
    setDraftBusinessName(salonSetup.businessName);
    setDraftInvoiceAddress(salonSetup.invoiceAddress);
    setDraftReportingYear(salonSetup.reportingYear);
    setDraftOnlineBooking(salonSetup.onlineBookingEnabled);
    setDraftOpenTime(salonSetup.businessHours?.open || '10:00');
    setDraftCloseTime(salonSetup.businessHours?.close || '20:00');
    setDraftClosedDay(salonSetup.businessHours?.closedDay || 'Sunday');
    setDraftSlotStepMin(salonSetup.slotStepMin);
    setDraftBookUpToDays(salonSetup.bookUpToDays);
    setDraftMinNoticeMin(salonSetup.minNoticeMin);
    setDraftHoldWebsiteRequestsMin(salonSetup.holdWebsiteRequestsMin);
    setDraftChargeGst(salonSetup.chargeGst);
    setDraftGstin(salonSetup.gstin);
    setDraftBillFormat(salonSetup.billNumberFormat);
    setDraftMaxDiscountPct(salonSetup.maxStaffDiscountPct);
  }, [salonSetup]);

  useEffect(() => {
    const prev = prevSettingsRef.current;
    const changedKeys = (Object.keys(settings) as (keyof AppSettings)[]).filter(
      (k) => settings[k] !== prev[k]
    );
    if (changedKeys.length > 0) {
      setDraftSettings((curr) => {
        const next = { ...curr };
        changedKeys.forEach((k) => {
          (next as Record<keyof AppSettings, AppSettings[keyof AppSettings]>)[k] = settings[k];
        });
        return next;
      });
    }
    prevSettingsRef.current = settings;
  }, [settings]);

  const isSalonDirty = useMemo(() => {
    const baseOpen = salonSetup.businessHours?.open || '10:00';
    const baseClose = salonSetup.businessHours?.close || '20:00';
    const baseClosedDay = salonSetup.businessHours?.closedDay || 'Sunday';
    return (
      draftBusinessName !== salonSetup.businessName ||
      draftInvoiceAddress !== salonSetup.invoiceAddress ||
      draftReportingYear !== salonSetup.reportingYear ||
      draftOnlineBooking !== salonSetup.onlineBookingEnabled ||
      draftOpenTime !== baseOpen ||
      draftCloseTime !== baseClose ||
      draftClosedDay !== baseClosedDay ||
      draftSlotStepMin !== salonSetup.slotStepMin ||
      draftBookUpToDays !== salonSetup.bookUpToDays ||
      draftMinNoticeMin !== salonSetup.minNoticeMin ||
      draftHoldWebsiteRequestsMin !== salonSetup.holdWebsiteRequestsMin ||
      draftChargeGst !== salonSetup.chargeGst ||
      draftGstin !== salonSetup.gstin ||
      draftBillFormat !== salonSetup.billNumberFormat ||
      draftMaxDiscountPct !== salonSetup.maxStaffDiscountPct
    );
  }, [
    salonSetup,
    draftBusinessName,
    draftInvoiceAddress,
    draftReportingYear,
    draftOnlineBooking,
    draftOpenTime,
    draftCloseTime,
    draftClosedDay,
    draftSlotStepMin,
    draftBookUpToDays,
    draftMinNoticeMin,
    draftHoldWebsiteRequestsMin,
    draftChargeGst,
    draftGstin,
    draftBillFormat,
    draftMaxDiscountPct,
  ]);

  const isSettingsDirty = useMemo(() => {
    return (Object.keys(settings) as (keyof AppSettings)[]).some(
      (k) => draftSettings[k] !== settings[k]
    );
  }, [draftSettings, settings]);

  const hasUnsavedChanges = isSalonDirty || isSettingsDirty;

  const handleSaveAll = () => {
    if (isSalonDirty && onUpdateSalonSetup) {
      onUpdateSalonSetup(
        {
          businessName: draftBusinessName.trim() || salonSetup.businessName,
          invoiceAddress: draftInvoiceAddress.trim(),
          reportingYear: draftReportingYear,
          onlineBookingEnabled: draftOnlineBooking,
          businessHours: {
            open: draftOpenTime,
            close: draftCloseTime,
            closedDay: draftClosedDay,
          },
          slotStepMin: draftSlotStepMin,
          bookUpToDays: Math.max(1, Number(draftBookUpToDays) || 30),
          minNoticeMin: Math.max(0, Number(draftMinNoticeMin) || 0),
          holdWebsiteRequestsMin: Math.max(15, Number(draftHoldWebsiteRequestsMin) || 120),
          chargeGst: draftChargeGst,
          gstin: draftGstin.trim().toUpperCase(),
          billNumberFormat: draftBillFormat.trim() || 'TGR/{FY}/{SEQ:4}',
          maxStaffDiscountPct: Math.min(100, Math.max(0, Number(draftMaxDiscountPct) || 0)),
        },
        'Salon & GST configuration'
      );
    }
    if (isSettingsDirty) {
      onUpdateSettings(
        draftSettings,
        isSalonDirty ? undefined : 'Settings & notification preferences saved.'
      );
    } else if (!onUpdateSalonSetup && isSalonDirty) {
      onTriggerTestToast('Salon settings saved.');
    }
  };

  const handleDiscardChanges = () => {
    setDraftBusinessName(salonSetup.businessName);
    setDraftInvoiceAddress(salonSetup.invoiceAddress);
    setDraftReportingYear(salonSetup.reportingYear);
    setDraftOnlineBooking(salonSetup.onlineBookingEnabled);
    setDraftOpenTime(salonSetup.businessHours?.open || '10:00');
    setDraftCloseTime(salonSetup.businessHours?.close || '20:00');
    setDraftClosedDay(salonSetup.businessHours?.closedDay || 'Sunday');
    setDraftSlotStepMin(salonSetup.slotStepMin);
    setDraftBookUpToDays(salonSetup.bookUpToDays);
    setDraftMinNoticeMin(salonSetup.minNoticeMin);
    setDraftHoldWebsiteRequestsMin(salonSetup.holdWebsiteRequestsMin);
    setDraftChargeGst(salonSetup.chargeGst);
    setDraftGstin(salonSetup.gstin);
    setDraftBillFormat(salonSetup.billNumberFormat);
    setDraftMaxDiscountPct(salonSetup.maxStaffDiscountPct);
    setDraftSettings(settings);
    onTriggerTestToast('Unsaved changes discarded.');
  };

  const playChime = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        const notes = [587.33, 880]; // D5 -> A5 subtle spa chime
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.11);
          gain.gain.setValueAtTime(0.001, now + i * 0.11);
          gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.11 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.11);
          osc.stop(now + i * 0.11 + 0.36);
        });
      }
    } catch {
      // ignore autoplay audio restrictions
    }
    onTriggerTestToast('Chime played — new website booking request alert preview.');
  };

  const handleDesktopToggle = async (next: boolean, stageOnly = false) => {
    if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // ignore permission failure in embedded iframe
      }
    }
    if (stageOnly) {
      setDraftSettings((prev) => ({ ...prev, desktopNotifications: next }));
      return;
    }
    onUpdateSettings(
      { desktopNotifications: next },
      next ? 'Desktop notifications enabled for this browser.' : 'Desktop notifications turned off.'
    );
  };

  const tabs: { id: SettingsTab; icon: typeof Building2 }[] = [
    { id: 'Salon & Preferences', icon: Building2 },
    { id: 'Appearance', icon: Paintbrush },
    { id: 'Application', icon: SlidersHorizontal },
    { id: 'Notifications', icon: Bell },
    { id: 'Security', icon: Shield },
  ];

  const billFormatPreview = formatBillNumber(
    draftBillFormat,
    15,
    draftReportingYear
  );

  return (
    <div className="space-y-6 max-w-4xl pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-stone-900 dark:text-[#F5F5F4]">
            Settings
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-[#A19B95]">
            Salon profile, business hours, tax configuration, and workspace preferences
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('salon-setup')}
          className="text-xs font-medium text-[#6B1D2F] dark:text-[#D9B679] hover:underline"
        >
          Open advanced Salon Setup →
        </button>
      </div>

      {/* Tab Bar */}
      <div
        role="tablist"
        aria-label="Settings sections"
        className="flex sm:inline-flex sm:flex-wrap items-center p-1 rounded-lg bg-stone-100 dark:bg-[#221F1D] border border-stone-200 dark:border-[#322E2B] overflow-x-auto max-w-full"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-white dark:bg-[#171514] text-stone-900 dark:text-[#F4F1EE] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 dark:text-[#A19B95] dark:hover:text-[#F4F1EE]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.id}</span>
            </button>
          );
        })}
      </div>

      {/* PRIMARY GROUPED VIEW: SALON & PREFERENCES */}
      {activeTab === 'Salon & Preferences' && (
        <div className="space-y-6">
          {/* 1. Salon Profile */}
          <section className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-5">
            <div className="flex items-start gap-3">
              <span className="h-9 w-9 rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-stone-200 dark:border-[#342F2D] flex items-center justify-center text-[#6B1D2F] dark:text-[#D9B679] shrink-0">
                <Building2 className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
                  Salon Profile
                </h2>
                <p className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
                  Studio identity, invoice address, and online booking availability.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Business Name
                </label>
                <input
                  type="text"
                  value={draftBusinessName}
                  onChange={(e) => setDraftBusinessName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Reporting Year
                </label>
                <select
                  value={draftReportingYear}
                  onChange={(e) =>
                    setDraftReportingYear(
                      e.target.value as SalonSetupConfig['reportingYear']
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] text-sm"
                >
                  <option value="Financial year (April – March)">
                    Financial year (April – March)
                  </option>
                  <option value="Calendar year (January – December)">
                    Calendar year (January – December)
                  </option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Invoice &amp; Studio Address
                </label>
                <input
                  type="text"
                  value={draftInvoiceAddress}
                  onChange={(e) => setDraftInvoiceAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] text-sm"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-stone-100 dark:border-[#262321] flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                  Online booking requests
                </div>
                <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                  Allow clients to submit appointment requests from the public website
                </div>
              </div>
              <ToggleSwitch
                label="Online booking requests"
                checked={draftOnlineBooking}
                onChange={setDraftOnlineBooking}
              />
            </div>
          </section>

          {/* 2. Business Hours */}
          <section className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-5">
            <div className="flex items-start gap-3">
              <span className="h-9 w-9 rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-stone-200 dark:border-[#342F2D] flex items-center justify-center text-[#6B1D2F] dark:text-[#D9B679] shrink-0">
                <Clock className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
                  Business Hours &amp; Scheduling Rules
                </h2>
                <p className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
                  Daily operating hours, weekly off day, and appointment slot cadence.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Opening Time
                </label>
                <input
                  type="time"
                  value={draftOpenTime}
                  onChange={(e) => setDraftOpenTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Closing Time
                </label>
                <input
                  type="time"
                  value={draftCloseTime}
                  onChange={(e) => setDraftCloseTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Weekly Closed Day
                </label>
                <select
                  value={draftClosedDay}
                  onChange={(e) => setDraftClosedDay(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] text-sm"
                >
                  <option value="None">Open all 7 days</option>
                  {WEEKDAYS.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-stone-100 dark:border-[#262321] text-sm">
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Slot Step
                </label>
                <select
                  value={draftSlotStepMin}
                  onChange={(e) => setDraftSlotStepMin(Number(e.target.value) as 15 | 30)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] text-xs font-medium tabular-nums"
                >
                  <option value={15}>15 mins</option>
                  <option value={30}>30 mins</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Advance Window (days)
                </label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={draftBookUpToDays}
                  onChange={(e) => setDraftBookUpToDays(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] text-xs font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Min Notice (mins)
                </label>
                <input
                  type="number"
                  min={0}
                  step={15}
                  value={draftMinNoticeMin}
                  onChange={(e) => setDraftMinNoticeMin(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] text-xs font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Hold Requests (mins)
                </label>
                <input
                  type="number"
                  min={15}
                  step={15}
                  value={draftHoldWebsiteRequestsMin}
                  onChange={(e) => setDraftHoldWebsiteRequestsMin(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] text-xs font-mono-tabular"
                />
              </div>
            </div>
          </section>

          {/* 3. Tax & GST Configuration */}
          <section className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="h-9 w-9 rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-stone-200 dark:border-[#342F2D] flex items-center justify-center text-[#6B1D2F] dark:text-[#D9B679] shrink-0">
                  <Percent className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
                    Tax &amp; GST Configuration
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
                    GST billing toggles, tax registration ID, invoice numbering format, and discount cap.
                  </p>
                </div>
              </div>
              <ToggleSwitch
                label="Charge GST (18%)"
                checked={draftChargeGst}
                onChange={setDraftChargeGst}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  GSTIN
                </label>
                <input
                  type="text"
                  placeholder="27AABCU9603R1ZM"
                  value={draftGstin}
                  onChange={(e) => setDraftGstin(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular text-xs uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Bill Number Format
                </label>
                <input
                  type="text"
                  placeholder="TGR/{FY}/{SEQ:4}"
                  value={draftBillFormat}
                  onChange={(e) => setDraftBillFormat(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular text-xs"
                />
                <div className="mt-1 text-[11px] text-stone-400 font-mono-tabular">
                  Preview: {billFormatPreview}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Max Staff Discount (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={draftMaxDiscountPct}
                  onChange={(e) => setDraftMaxDiscountPct(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular text-xs"
                />
              </div>
            </div>
          </section>

          {/* 4. Notification Preferences */}
          <section className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="h-9 w-9 rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-stone-200 dark:border-[#342F2D] flex items-center justify-center text-[#6B1D2F] dark:text-[#D9B679] shrink-0">
                  <Bell className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
                    Notification Preferences
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
                    Real-time alerts, chime playback, and operational event triggers.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={playChime}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] hover:bg-stone-100 dark:hover:bg-[#262321]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Play test sound</span>
              </button>
            </div>

            <div className="divide-y divide-stone-100 dark:divide-[#262321]">
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                    Toast notifications
                  </div>
                  <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                    Show pop-up alerts for saved bills, bookings, and stock changes
                  </div>
                </div>
                <ToggleSwitch
                  label="Toast notifications"
                  checked={draftSettings.toastNotifications}
                  onChange={(val) =>
                    setDraftSettings((prev) => ({ ...prev, toastNotifications: val }))
                  }
                />
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                    Desktop notifications
                  </div>
                  <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                    Native browser alerts for incoming booking requests
                  </div>
                </div>
                <ToggleSwitch
                  label="Desktop notifications"
                  checked={draftSettings.desktopNotifications}
                  onChange={(val) => handleDesktopToggle(val, true)}
                />
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                    Notification chime
                  </div>
                  <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                    Play a subtle chime when website booking requests arrive
                  </div>
                </div>
                <ToggleSwitch
                  label="Notification chime"
                  checked={draftSettings.notificationSound}
                  onChange={(val) =>
                    setDraftSettings((prev) => ({ ...prev, notificationSound: val }))
                  }
                />
              </div>

              {(
                [
                  {
                    key: 'eventWebsiteRequest',
                    title: 'New website booking requests',
                    desc: 'Alert front desk when a client submits an online booking request',
                  },
                  {
                    key: 'eventLowStock',
                    title: 'Low inventory thresholds',
                    desc: 'Notify when retail or parlour products reach or drop below alert level',
                  },
                  {
                    key: 'eventBirthdays',
                    title: 'Daily client birthdays',
                    desc: 'Morning reminder digest to send birthday wishes via WhatsApp',
                  },
                  {
                    key: 'eventBillRefund',
                    title: 'Bill refunds & discount overrides',
                    desc: 'Immediate manager notice when a paid invoice is refunded',
                  },
                ] as const
              ).map((ev) => (
                <div key={ev.key} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                      {ev.title}
                    </div>
                    <div className="text-xs text-stone-500 dark:text-[#A19B95]">{ev.desc}</div>
                  </div>
                  <ToggleSwitch
                    label={ev.title}
                    checked={draftSettings[ev.key]}
                    onChange={(val) =>
                      setDraftSettings((prev) => ({ ...prev, [ev.key]: val }))
                    }
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 1: APPEARANCE */}
      {activeTab === 'Appearance' && (
        <div className="space-y-5">
          <section className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-4">
            <div>
              <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
                Theme
              </h2>
              <p className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
                Choose your preferred color scheme for this device.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'light', label: 'Light', icon: Sun },
                  { id: 'dark', label: 'Dark', icon: Moon },
                  { id: 'system', label: 'System', icon: Monitor },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = settings.themeMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ themeMode: opt.id }, `Theme set to ${opt.label}.`)
                    }
                    className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-[#6B1D2F] text-white border-[#6B1D2F] dark:bg-[#D9B679] dark:text-[#191716] dark:border-[#D9B679]'
                        : 'bg-[#FAF9F6] dark:bg-[#1D1B1A] border-stone-200 dark:border-[#342F2D] text-stone-700 dark:text-[#D5CEC7] hover:bg-stone-100 dark:hover:bg-[#25211F]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-4">
            <div>
              <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
                Display
              </h2>
              <p className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
                Density and formatting preferences for this device.
              </p>
            </div>

            <div className="divide-y divide-stone-100 dark:divide-[#262321]">
              <div className="py-3.5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                    Date format
                  </div>
                  <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                    {settings.dateFormat === 'relative'
                      ? 'Shows “2 hours ago”, “yesterday”'
                      : 'Shows “Dec 9, 2026, 08:17”'}
                  </div>
                </div>
                <select
                  aria-label="Date format"
                  value={settings.dateFormat}
                  onChange={(e) =>
                    onUpdateSettings(
                      { dateFormat: e.target.value as 'relative' | 'exact' },
                      `Date format switched to ${e.target.value}.`
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                >
                  <option value="relative">Relative</option>
                  <option value="exact">Exact date &amp; time</option>
                </select>
              </div>

              <div className="py-3.5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                    Default page size
                  </div>
                  <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                    Number of items per page in lists on this device
                  </div>
                </div>
                <select
                  aria-label="Default page size"
                  value={settings.defaultPageSize}
                  onChange={(e) =>
                    onUpdateSettings(
                      { defaultPageSize: Number(e.target.value) as 10 | 25 | 50 },
                      `Default list size set to ${e.target.value} items.`
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] tabular-nums"
                >
                  <option value={10}>10 items</option>
                  <option value={25}>25 items</option>
                  <option value={50}>50 items</option>
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-4">
            <div>
              <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
                Notification behaviour
              </h2>
              <p className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
                How alerts surface in this browser. These are device-local; what events you receive is set under{' '}
                <button
                  type="button"
                  onClick={() => setActiveTab('Notifications')}
                  className="text-[#6B1D2F] dark:text-[#D9B679] font-medium hover:underline"
                >
                  Notifications
                </button>
                .
              </p>
            </div>

            <div className="divide-y divide-stone-100 dark:divide-[#262321]">
              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                    Toast notifications
                  </div>
                  <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                    Show pop-up notifications for real-time events
                  </div>
                </div>
                <ToggleSwitch
                  label="Toast notifications"
                  checked={settings.toastNotifications}
                  onChange={(val) =>
                    onUpdateSettings(
                      { toastNotifications: val },
                      val ? 'Toast alerts enabled.' : undefined
                    )
                  }
                />
              </div>

              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                    Desktop notifications
                  </div>
                  <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                    Show native browser notifications (requires permission)
                  </div>
                </div>
                <ToggleSwitch
                  label="Desktop notifications"
                  checked={settings.desktopNotifications}
                  onChange={(val) => handleDesktopToggle(val, false)}
                />
              </div>

              <div className="py-3.5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                    Notification sound
                  </div>
                  <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                    Play a sound when a notification arrives (a chime for new booking requests)
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={playChime}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] hover:bg-stone-100 dark:hover:bg-[#262321]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Play test sound</span>
                  </button>
                  <ToggleSwitch
                    label="Notification sound"
                    checked={settings.notificationSound}
                    onChange={(val) =>
                      onUpdateSettings({ notificationSound: val }, 'Notification sound preference updated.')
                    }
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: APPLICATION */}
      {activeTab === 'Application' && (
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
              Application defaults
            </h2>
            <p className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
              Personal workflow startup route and device preference reset. Business-wide billing, GST, and booking rules live in{' '}
              <button
                type="button"
                onClick={() => onNavigate('salon-setup')}
                className="text-[#6B1D2F] dark:text-[#D9B679] font-medium hover:underline"
              >
                Salon Setup
              </button>
              .
            </p>
          </div>

          <div className="divide-y divide-stone-100 dark:divide-[#262321]">
            <div className="py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                  Default landing screen
                </div>
                <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                  Screen opened when you launch the portal
                </div>
              </div>
              <select
                value={settings.defaultLandingRoute}
                onChange={(e) =>
                  onUpdateSettings(
                    { defaultLandingRoute: e.target.value as RouteId },
                    'Startup screen preference saved.'
                  )
                }
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
              >
                <option value="dashboard">Dashboard</option>
                <option value="appointments">Appointments</option>
                <option value="billing">Billing (POS)</option>
                <option value="inventory">Inventory</option>
              </select>
            </div>

            <div className="py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                  Reset device settings
                </div>
                <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                  Restore System theme, relative dates, and 25 rows/page
                </div>
              </div>
              <button
                type="button"
                onClick={onResetSettings}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] hover:bg-[#FAF9F6] dark:hover:bg-[#1D1B1A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore defaults</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: NOTIFICATIONS */}
      {activeTab === 'Notifications' && (
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
              Event subscriptions
            </h2>
            <p className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
              Choose which operational events trigger alerts in the header bell, toasts, and chimes.
            </p>
          </div>

          <div className="divide-y divide-stone-100 dark:divide-[#262321]">
            {(
              [
                {
                  key: 'eventWebsiteRequest',
                  title: 'New website booking requests',
                  desc: 'Alert front desk when a client submits an online booking request',
                },
                {
                  key: 'eventLowStock',
                  title: 'Low inventory thresholds',
                  desc: 'Notify when retail or parlour products reach or drop below alert level',
                },
                {
                  key: 'eventBirthdays',
                  title: 'Daily client birthdays',
                  desc: 'Morning reminder digest to send birthday wishes via WhatsApp',
                },
                {
                  key: 'eventBillRefund',
                  title: 'Bill refunds & discount overrides',
                  desc: 'Immediate manager notice when a paid invoice is refunded',
                },
              ] as const
            ).map((ev) => (
              <div key={ev.key} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                    {ev.title}
                  </div>
                  <div className="text-xs text-stone-500 dark:text-[#A19B95]">{ev.desc}</div>
                </div>
                <ToggleSwitch
                  label={ev.title}
                  checked={settings[ev.key]}
                  onChange={(val) =>
                    onUpdateSettings({ [ev.key]: val }, `${ev.title} ${val ? 'enabled' : 'muted'}.`)
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SECURITY */}
      {activeTab === 'Security' && (
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
              Session &amp; security
            </h2>
            <p className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
              Device session controls and token refresh auditability.
            </p>
          </div>

          <div className="rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-stone-200 dark:border-[#2B2725] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs space-y-0.5">
              <div className="font-semibold text-stone-900 dark:text-[#F4F1EE]">
                Current browser session · Active
              </div>
              <div className="text-stone-500 dark:text-[#A19B95]">
                Signed in as parasharam1604@gmail.com (Administrator) · Recorded in Audit Log
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSessionsCleared(true);
                onTriggerTestToast('All other refresh tokens revoked.');
              }}
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] hover:bg-stone-50 dark:hover:bg-[#23201E]"
            >
              {sessionsCleared ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  Other sessions signed out
                </span>
              ) : (
                'Sign out other sessions'
              )}
            </button>
          </div>

          <div className="py-2 flex flex-wrap items-center justify-between gap-4 border-t border-stone-100 dark:border-[#262321] pt-4">
            <div>
              <div className="text-sm font-medium text-stone-900 dark:text-[#F4F1EE]">
                Idle session timeout
              </div>
              <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                Automatically lock front-desk terminals after inactivity
              </div>
            </div>
            <select
              value={settings.sessionTimeoutMin}
              onChange={(e) =>
                onUpdateSettings(
                  { sessionTimeoutMin: Number(e.target.value) },
                  'Idle timeout preference updated.'
                )
              }
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>60 minutes</option>
              <option value={0}>Never</option>
            </select>
          </div>
        </div>
      )}

      {/* Sticky Save Changes Bar */}
      <div className="sticky bottom-3 sm:bottom-4 z-20 rounded-xl bg-white/95 dark:bg-[#171514]/95 backdrop-blur-md border border-stone-200 dark:border-[#2E2A27] px-4 py-3 sm:px-5 sm:py-3.5 shadow-lg flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <span
            className={`h-2 w-2 rounded-full shrink-0 ${
              hasUnsavedChanges ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
          />
          <span className="font-medium text-stone-700 dark:text-[#D5CEC7]">
            {hasUnsavedChanges
              ? 'You have unsaved configuration changes'
              : 'All salon & workspace settings are up to date'}
          </span>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          {hasUnsavedChanges && (
            <button
              type="button"
              onClick={handleDiscardChanges}
              className="min-h-[40px] sm:min-h-0 px-3.5 py-2 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] text-stone-700 dark:text-[#D5CEC7] hover:bg-stone-50 dark:hover:bg-[#1D1B1A]"
            >
              Discard
            </button>
          )}
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={!hasUnsavedChanges}
            className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
              hasUnsavedChanges
                ? 'bg-[#6B1D2F] hover:bg-[#571625] text-white shadow-xs'
                : 'bg-stone-100 dark:bg-[#24211F] text-stone-400 dark:text-[#6E6761] cursor-not-allowed'
            }`}
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
}
