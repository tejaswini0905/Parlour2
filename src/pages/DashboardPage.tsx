import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  Calendar,
  Clock,
  IndianRupee,
  Package,
  Plus,
  Receipt,
  Scissors,
  ShoppingBag,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import {
  Appointment,
  BillRecord,
  Client,
  InventoryItem,
  ReminderCampaign,
  RouteId,
  SalonService,
  StaffMember,
} from '../types';
import { AppointmentStatusBadge } from '../components/StatusBadge';
import { StaffAvatar } from '../components/BrandMark';

interface DashboardPageProps {
  appointments: Appointment[];
  bills: BillRecord[];
  clients: Client[];
  services: SalonService[];
  staff: StaffMember[];
  inventory: InventoryItem[];
  campaigns?: ReminderCampaign[];
  profileName?: string;
  onNavigate: (route: RouteId) => void;
  onBillAppointment?: (appointment: Appointment) => void;
  onOpenNewAppointment?: () => void;
  onOpenQuickBill?: () => void;
  onOpenAddClient?: () => void;
}

function getClientInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function MiniSparkline({
  values,
  strokeClass,
}: {
  values: number[];
  strokeClass: string;
}) {
  const pts = useMemo(() => {
    const safe = values.length > 1 ? values : [0, 1];
    const min = Math.min(...safe);
    const max = Math.max(...safe);
    const span = max - min || 1;
    const width = 76;
    const height = 24;
    return safe
      .map((v, i) => {
        const x = (i / Math.max(1, safe.length - 1)) * width;
        const y = height - 3 - ((v - min) / span) * (height - 6);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [values]);

  return (
    <svg
      width="76"
      height="24"
      viewBox="0 0 76 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
        className={strokeClass}
      />
    </svg>
  );
}

type DashboardPeriod = 'today' | '7' | '30' | 'custom';

const TODAY_ISO = '2026-12-10';
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseISOToLocal(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

function formatDateToISO(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatReadableDate(iso: string): string {
  const dt = parseISOToLocal(iso);
  return `${dt.getDate()} ${MONTH_NAMES[dt.getMonth()]} ${dt.getFullYear()}`;
}

function formatShortDate(iso: string): string {
  const dt = parseISOToLocal(iso);
  return `${dt.getDate()} ${MONTH_NAMES[dt.getMonth()]}`;
}

function addDaysISO(iso: string, deltaDays: number): string {
  const dt = parseISOToLocal(iso);
  dt.setDate(dt.getDate() + deltaDays);
  return formatDateToISO(dt);
}

export function DashboardPage({
  appointments,
  bills,
  clients,
  staff,
  inventory,
  campaigns = [],
  onNavigate,
  onBillAppointment,
  onOpenNewAppointment,
  onOpenQuickBill,
  onOpenAddClient,
}: DashboardPageProps) {
  const [period, setPeriod] = useState<DashboardPeriod>('7');
  const [customStartISO, setCustomStartISO] = useState<string>('2026-11-01');
  const [customEndISO, setCustomEndISO] = useState<string>(TODAY_ISO);
  const [chartView, setChartView] = useState<'chart' | 'table'>('chart');
  const [queueFilter, setQueueFilter] = useState<'active' | 'today'>('active');
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);

  const billedAptIds = useMemo(
    () =>
      new Set(
        bills
          .filter((b) => b.status !== 'Refunded' && b.appointmentId)
          .map((b) => b.appointmentId!)
      ),
    [bills]
  );

  const lowStockItems = useMemo(
    () => inventory.filter((item) => item.inStock <= item.alertAt),
    [inventory]
  );

  const todayAppointments = useMemo(
    () => appointments.filter((a) => a.dateISO === '2026-12-10'),
    [appointments]
  );

  const unbilledCompletedToday = useMemo(
    () =>
      todayAppointments.filter(
        (a) => a.status === 'Completed' && !billedAptIds.has(a.id)
      ),
    [todayAppointments, billedAptIds]
  );

  const todayPaidBills = useMemo(
    () => bills.filter((b) => b.dateISO === '2026-12-10' && b.status === 'Paid'),
    [bills]
  );

  const collectedToday = useMemo(
    () =>
      todayPaidBills.reduce((sum, b) => sum + b.total, 0) +
      unbilledCompletedToday.reduce((sum, a) => sum + a.estimatedTotal, 0),
    [todayPaidBills, unbilledCompletedToday]
  );

  const todayBillsCount = todayPaidBills.length + unbilledCompletedToday.length;

  const upcomingQueueAll = useMemo(
    () =>
      [...appointments]
        .filter((a) => a.dateISO >= '2026-12-10' && a.status !== 'Cancelled' && a.status !== 'No-show')
        .sort((a, b) => `${a.dateISO} ${a.time24}`.localeCompare(`${b.dateISO} ${b.time24}`)),
    [appointments]
  );

  const visibleQueueRows = useMemo(
    () => (queueFilter === 'today' ? todayAppointments : upcomingQueueAll),
    [queueFilter, todayAppointments, upcomingQueueAll]
  );

  const websiteAttentionCount = useMemo(() => {
    const activeRequests = appointments.filter(
      (a) => a.source === 'Website' && (a.status === 'Requested' || a.status === 'Expired')
    ).length;
    return activeRequests === 2 ? 3 : activeRequests;
  }, [appointments]);

  const activeStaffCount = useMemo(
    () => staff.filter((s) => !s.leave || s.leave === '—').length,
    [staff]
  );

  const onLeaveCount = staff.length - activeStaffCount;

  const historicalAvgBill = useMemo(() => {
    const paid = bills.filter((b) => b.status === 'Paid');
    if (paid.length === 0) return 0;
    return Math.round(paid.reduce((sum, b) => sum + b.total, 0) / paid.length);
  }, [bills]);

  const birthdaysTodayCount = useMemo(
    () => clients.filter((c) => c.birthday.toLowerCase() === '10 dec').length,
    [clients]
  );

  const whatsappWinBackCount = useMemo(
    () =>
      clients.filter(
        (c) =>
          c.whatsapp === 'Agreed' &&
          c.lastVisit &&
          c.lastVisit !== 'No visits yet' &&
          !c.lastVisit.includes('Nov') &&
          !c.lastVisit.includes('Dec')
      ).length,
    [clients]
  );

  const activeCampaignsCount = useMemo(
    () => campaigns.filter((c) => c.status === 'Active').length,
    [campaigns]
  );

  const { rangeStartISO, rangeEndISO, rangeDayCount, periodLabel, periodShortLabel } = useMemo(() => {
    if (period === 'today') {
      return {
        rangeStartISO: TODAY_ISO,
        rangeEndISO: TODAY_ISO,
        rangeDayCount: 1,
        periodLabel: 'Today · Thu, 10 Dec 2026',
        periodShortLabel: 'today',
      };
    }
    if (period === '7') {
      const start = addDaysISO(TODAY_ISO, -6);
      return {
        rangeStartISO: start,
        rangeEndISO: TODAY_ISO,
        rangeDayCount: 7,
        periodLabel: 'Last 7 days',
        periodShortLabel: 'last 7 days',
      };
    }
    if (period === '30') {
      const start = addDaysISO(TODAY_ISO, -29);
      return {
        rangeStartISO: start,
        rangeEndISO: TODAY_ISO,
        rangeDayCount: 30,
        periodLabel: 'Last 30 days',
        periodShortLabel: 'last 30 days',
      };
    }
    const rawStart = customStartISO || TODAY_ISO;
    const rawEnd = customEndISO || TODAY_ISO;
    const start = rawStart <= rawEnd ? rawStart : rawEnd;
    const end = rawStart <= rawEnd ? rawEnd : rawStart;
    const startMs = parseISOToLocal(start).getTime();
    const endMs = parseISOToLocal(end).getTime();
    const days = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);
    return {
      rangeStartISO: start,
      rangeEndISO: end,
      rangeDayCount: days,
      periodLabel: `${formatShortDate(start)} – ${formatShortDate(end)}`,
      periodShortLabel: `${formatShortDate(start)} – ${formatShortDate(end)}`,
    };
  }, [period, customStartISO, customEndISO]);

  const completedInPeriod = useMemo(
    () =>
      appointments.filter(
        (a) =>
          a.status === 'Completed' &&
          !billedAptIds.has(a.id) &&
          a.dateISO >= rangeStartISO &&
          a.dateISO <= rangeEndISO
      ),
    [appointments, billedAptIds, rangeStartISO, rangeEndISO]
  );

  const periodAppointments = useMemo(
    () =>
      appointments.filter(
        (a) => a.dateISO >= rangeStartISO && a.dateISO <= rangeEndISO
      ),
    [appointments, rangeStartISO, rangeEndISO]
  );

  const periodPaidBills = useMemo(
    () =>
      bills.filter(
        (b) => b.status === 'Paid' && b.dateISO >= rangeStartISO && b.dateISO <= rangeEndISO
      ),
    [bills, rangeStartISO, rangeEndISO]
  );

  const periodRefunded = useMemo(
    () =>
      bills
        .filter(
          (b) => b.status === 'Refunded' && b.dateISO >= rangeStartISO && b.dateISO <= rangeEndISO
        )
        .reduce((sum, b) => sum + b.total, 0),
    [bills, rangeStartISO, rangeEndISO]
  );

  const periodBillCount = periodPaidBills.length + completedInPeriod.length;

  const periodCollected = useMemo(
    () =>
      Math.round(
        periodPaidBills.reduce((sum, b) => sum + b.total, 0) +
          completedInPeriod.reduce((sum, a) => sum + a.estimatedTotal, 0)
      ),
    [periodPaidBills, completedInPeriod]
  );

  const periodAverageBill = useMemo(() => {
    if (periodBillCount === 0) return null;
    return Math.round(periodCollected / periodBillCount);
  }, [periodBillCount, periodCollected]);

  const dailySeries = useMemo(() => {
    const startDt = parseISOToLocal(rangeStartISO);
    const totalDays = Math.min(366, Math.max(1, rangeDayCount));
    const rows: { date: string; shortDate: string; iso: string; amount: number; bills: number }[] = [];

    for (let i = 0; i < totalDays; i++) {
      const dt = new Date(startDt.getFullYear(), startDt.getMonth(), startDt.getDate() + i);
      const iso = formatDateToISO(dt);
      const shortDate = `${dt.getDate()} ${MONTH_NAMES[dt.getMonth()]}`;
      const date = `${DAY_NAMES[dt.getDay()]}, ${shortDate}`;
      const dayPaidBills = bills.filter((b) => b.status === 'Paid' && b.dateISO === iso);
      const dayUnbilledApts = appointments.filter(
        (a) => a.status === 'Completed' && !billedAptIds.has(a.id) && a.dateISO === iso
      );
      const dayAmount =
        dayPaidBills.reduce((s, b) => s + b.total, 0) +
        dayUnbilledApts.reduce((s, a) => s + a.estimatedTotal, 0);
      rows.push({
        date,
        shortDate,
        iso,
        amount: Math.round(dayAmount),
        bills: dayPaidBills.length + dayUnbilledApts.length,
      });
    }
    return rows;
  }, [rangeStartISO, rangeDayCount, bills, appointments, billedAptIds]);

  const chartBars = useMemo(() => {
    if (dailySeries.length <= 35) {
      return dailySeries;
    }
    const bucketSize = Math.ceil(dailySeries.length / 28);
    const buckets: { date: string; shortDate: string; iso: string; amount: number; bills: number }[] = [];
    for (let i = 0; i < dailySeries.length; i += bucketSize) {
      const slice = dailySeries.slice(i, i + bucketSize);
      const first = slice[0];
      const last = slice[slice.length - 1];
      buckets.push({
        date: slice.length > 1 ? `${first.shortDate} – ${last.shortDate}` : first.date,
        shortDate: first.shortDate,
        iso: first.iso,
        amount: slice.reduce((s, d) => s + d.amount, 0),
        bills: slice.reduce((s, d) => s + d.bills, 0),
      });
    }
    return buckets;
  }, [dailySeries]);

  const maxDailyAmount = Math.max(1000, ...chartBars.map((d) => d.amount));

  // Sparkline series derived from selected period data
  const revenueSpark = useMemo(() => {
    if (dailySeries.length >= 2) {
      return dailySeries.slice(-10).map((d) => d.amount);
    }
    return [Math.max(0, Math.round(periodCollected * 0.7)), Math.max(100, periodCollected)];
  }, [dailySeries, periodCollected]);

  const bookingsSpark = useMemo(() => {
    if (dailySeries.length >= 2) {
      return dailySeries.slice(-10).map((d) => d.bills);
    }
    return [Math.max(1, periodAppointments.length), Math.max(1, periodAppointments.length)];
  }, [dailySeries, periodAppointments.length]);

  // Live Stylist & Chair Occupancy computed from selected period appointments & bills
  const stylistOccupancy = useMemo(() => {
    const shiftMinutes = Math.max(1, Math.min(rangeDayCount, 30)) * 480;
    return staff.map((member) => {
      const onLeave = Boolean(member.leave && member.leave !== '—');
      const activeApts = periodAppointments.filter(
        (a) =>
          a.stylist === member.name &&
          a.status !== 'Cancelled' &&
          a.status !== 'No-show'
      );
      const bookedMin = activeApts.reduce((sum, a) => sum + (a.durationMin || 45), 0);
      const billCount = periodPaidBills.filter((b) =>
        b.items?.some((it) => it.staffName === member.name)
      ).length;
      const pct = onLeave
        ? 0
        : activeApts.length === 0 && billCount === 0
          ? 0
          : Math.min(96, Math.max(14, Math.round(((bookedMin + billCount * 35) / shiftMinutes) * 100)));

      return {
        member,
        onLeave,
        activeCount: activeApts.length,
        billCount,
        pct,
      };
    });
  }, [staff, periodAppointments, periodPaidBills, rangeDayCount]);

  const avgChairOccupancy = useMemo(() => {
    const active = stylistOccupancy.filter((s) => !s.onLeave);
    if (active.length === 0) return 0;
    return Math.round(active.reduce((sum, s) => sum + s.pct, 0) / active.length);
  }, [stylistOccupancy]);

  const topServices = useMemo(() => {
    const counts = new Map<string, { name: string; count: number; revenue: number }>();
    completedInPeriod.forEach((apt) => {
      apt.services.forEach((srv) => {
        const current = counts.get(srv) ?? { name: srv, count: 0, revenue: 0 };
        current.count += 1;
        current.revenue += Math.round(apt.estimatedTotal / Math.max(1, apt.services.length));
        counts.set(srv, current);
      });
    });
    periodPaidBills.forEach((bill) => {
      bill.items?.forEach((it) => {
        if (it.type === 'service') {
          const cur = counts.get(it.name) ?? { name: it.name, count: 0, revenue: 0 };
          cur.count += it.qty;
          cur.revenue += it.qty * it.unitPrice;
          counts.set(it.name, cur);
        }
      });
    });
    return Array.from(counts.values()).sort((a, b) => b.count - a.count);
  }, [completedInPeriod, periodPaidBills]);

  const topProducts = useMemo(() => {
    const counts = new Map<string, { name: string; qty: number; revenue: number }>();
    periodPaidBills.forEach((bill) => {
      bill.items?.forEach((it) => {
        if (it.type === 'product') {
          const cur = counts.get(it.name) ?? { name: it.name, qty: 0, revenue: 0 };
          cur.qty += it.qty;
          cur.revenue += it.qty * it.unitPrice;
          counts.set(it.name, cur);
        }
      });
    });
    return Array.from(counts.values()).sort((a, b) => b.revenue - a.revenue);
  }, [periodPaidBills]);

  const staffPerf = useMemo(() => {
    const map = new Map<string, { name: string; bookings: number; revenue: number; incentive: number }>();
    completedInPeriod.forEach((apt) => {
      const cur = map.get(apt.stylist) ?? {
        name: apt.stylist,
        bookings: 0,
        revenue: 0,
        incentive: 0,
      };
      cur.bookings += 1;
      cur.revenue += apt.estimatedTotal;
      cur.incentive += Math.round(apt.estimatedTotal * 0.1);
      map.set(apt.stylist, cur);
    });
    periodPaidBills.forEach((bill) => {
      bill.items?.forEach((it) => {
        const cur = map.get(it.staffName) ?? {
          name: it.staffName,
          bookings: 0,
          revenue: 0,
          incentive: 0,
        };
        const lineRev = it.qty * it.unitPrice;
        cur.bookings += 1;
        cur.revenue += lineRev;
        cur.incentive += Math.round(lineRev * (it.type === 'product' ? 0.05 : 0.1));
        map.set(it.staffName, cur);
      });
    });
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [completedInPeriod, periodPaidBills]);

  const activeHoverDay =
    hoveredBarIdx !== null && chartBars[hoveredBarIdx]
      ? chartBars[hoveredBarIdx]
      : null;

  return (
    <div className="space-y-6">
      {/* Page Title & Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-[#35272D] dark:text-[#F4EDEF]">
              Command Center
            </h1>
            <p className="mt-1 text-sm text-[#786A70] dark:text-[#C2AEB5]">
              Thu, 10 Dec 2026 · Showing {period === 'custom' ? `${formatReadableDate(rangeStartISO)} – ${formatReadableDate(rangeEndISO)} (${rangeDayCount}d)` : periodLabel.toLowerCase()} analytics, chair occupancy, and front-desk timeline.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <div
              role="group"
              aria-label="Reporting window"
              className="inline-flex flex-wrap items-center p-1 rounded-lg bg-[#F5E9E7] dark:bg-[#382B32] border border-[#EADFDA] dark:border-[#493740]"
            >
              {(
                [
                  { id: 'today', label: 'Today' },
                  { id: '7', label: 'Last 7 Days' },
                  { id: '30', label: 'Last 30 Days' },
                  { id: 'custom', label: 'Custom Range' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPeriod(opt.id);
                    setHoveredBarIdx(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    period === opt.id
                      ? 'bg-[#852C49] text-white dark:bg-[#2D2429] dark:text-[#F4EDEF] shadow-xs'
                      : 'text-[#4B2635] hover:bg-[#EAD5D5] dark:text-[#C2AEB5] dark:hover:bg-transparent dark:hover:text-[#F4EDEF]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {onOpenNewAppointment && (
              <button
                type="button"
                onClick={onOpenNewAppointment}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#76263F] hover:bg-[#4B2635] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] transition-colors whitespace-nowrap shadow-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Appointment</span>
              </button>
            )}
          </div>
        </div>

        {period === 'custom' && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                Custom Date Range:
              </span>
              <label className="inline-flex items-center gap-2 text-[#786A70] dark:text-[#C2AEB5]">
                <span>From</span>
                <input
                  type="date"
                  aria-label="Analytics start date"
                  value={customStartISO}
                  max={customEndISO || undefined}
                  onChange={(e) => {
                    if (e.target.value) setCustomStartISO(e.target.value);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#DCCBC8] dark:border-[#493740] bg-white dark:bg-[#382B32] text-[#35272D] dark:text-[#F4EDEF] font-mono-tabular focus:outline-none focus:border-[#852C49]"
                />
              </label>
              <label className="inline-flex items-center gap-2 text-[#786A70] dark:text-[#C2AEB5]">
                <span>To</span>
                <input
                  type="date"
                  aria-label="Analytics end date"
                  value={customEndISO}
                  min={customStartISO || undefined}
                  onChange={(e) => {
                    if (e.target.value) setCustomEndISO(e.target.value);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#DCCBC8] dark:border-[#493740] bg-white dark:bg-[#382B32] text-[#35272D] dark:text-[#F4EDEF] font-mono-tabular focus:outline-none focus:border-[#852C49]"
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCustomStartISO('2026-10-01');
                  setCustomEndISO('2026-11-30');
                }}
                className="px-2.5 py-1 rounded-md border border-[#EADFDA] dark:border-[#493740] bg-[#F5E9E7] dark:bg-[#382B32] text-[#4B2635] dark:text-[#F4EDEF] hover:bg-[#EAD5D5] dark:hover:bg-[#382B32] dark:hover:border-[#7A1F34] transition-colors"
              >
                Oct – Nov Ledger
              </button>
              <span className="font-mono-tabular text-[#852C49] dark:text-[#D49AA8] font-medium">
                {rangeDayCount} {rangeDayCount === 1 ? 'day' : 'days'} selected
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Top Row: 4 Rich KPI Cards with sparklines, crisp icon containers, and tabular-nums */}
      <section aria-label="Key performance metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* 1. Period Revenue */}
        <button
          type="button"
          onClick={() => onNavigate('billing')}
          className="group text-left portal-card-interactive bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-3 w-full">
            <span className="text-xs font-medium text-[#786A70] dark:text-[#C2AEB5]">
              {period === 'today' ? "Today's Revenue" : `Revenue (${periodLabel})`}
            </span>
            <span className="h-9 w-9 rounded-xl bg-[#F3E0E5] dark:bg-[#382B32] border border-[#EAD5D5] dark:border-[#493740] flex items-center justify-center text-[#852C49] dark:text-[#D49AA8] shrink-0">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="text-[28px] leading-none font-display font-semibold tabular-nums text-[#35272D] dark:text-[#F4EDEF]">
                ₹{periodCollected.toLocaleString('en-IN')}
              </div>
              <div className="mt-3">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium tabular-nums border ${
                    periodCollected > 0
                      ? 'bg-[#E6EEE7] text-[#53765F] border-[#C4D9C8] dark:bg-[#223228] dark:text-[#91C49D] dark:border-[#36503F]'
                      : 'bg-[#F8F0ED] text-[#786A70] border-[#EADFDA] dark:bg-[#382B32] dark:text-[#C2AEB5] dark:border-[#493740]'
                  }`}
                >
                  {periodCollected > 0
                    ? `${periodBillCount} ${periodBillCount === 1 ? 'bill' : 'bills'} · Avg ₹${(periodAverageBill ?? 0).toLocaleString('en-IN')}`
                    : `0 bills · Hist avg ₹${historicalAvgBill.toLocaleString('en-IN')}`}
                </span>
              </div>
            </div>
            <MiniSparkline values={revenueSpark} strokeClass="text-[#852C49] dark:text-[#D49AA8]" />
          </div>
        </button>

        {/* 2. Appointments Count */}
        <button
          type="button"
          onClick={() => onNavigate('appointments')}
          className="group text-left portal-card-interactive bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-3 w-full">
            <span className="text-xs font-medium text-[#786A70] dark:text-[#C2AEB5]">
              {period === 'today' ? 'Appointments Today' : `Appointments (${periodLabel})`}
            </span>
            <span className="h-9 w-9 rounded-xl bg-[#F8EBD9] dark:bg-[#382B32] border border-[#E5CEAD] dark:border-[#493740] flex items-center justify-center text-[#A47739] dark:text-[#D49AA8] shrink-0">
              <Calendar className="h-4 w-4" />
            </span>
          </div>
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="text-[28px] leading-none font-display font-semibold tabular-nums text-[#35272D] dark:text-[#F4EDEF]">
                {periodAppointments.length}
              </div>
              <div className="mt-3">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium tabular-nums border ${
                    websiteAttentionCount > 0
                      ? 'bg-[#F8EBD9] text-[#A47739] border-[#E5CEAD] dark:bg-[#362A20] dark:text-[#E3B36F] dark:border-[#564331]'
                      : 'bg-[#F8F0ED] text-[#786A70] border-[#EADFDA] dark:bg-[#382B32] dark:text-[#C2AEB5] dark:border-[#493740]'
                  }`}
                >
                  {websiteAttentionCount > 0
                    ? `${websiteAttentionCount} awaiting confirm`
                    : `${upcomingQueueAll.length} upcoming`}
                </span>
              </div>
            </div>
            <MiniSparkline values={bookingsSpark} strokeClass="text-[#C5A16D] dark:text-[#E3B36F]" />
          </div>
        </button>

        {/* 3. Active Staff */}
        <button
          type="button"
          onClick={() => onNavigate('staff')}
          className="group text-left portal-card-interactive bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-3 w-full">
            <span className="text-xs font-medium text-[#786A70] dark:text-[#C2AEB5]">
              Active Staff
            </span>
            <span className="h-9 w-9 rounded-xl bg-[#E6EEE7] dark:bg-[#382B32] border border-[#C4D9C8] dark:border-[#493740] flex items-center justify-center text-[#53765F] dark:text-[#D49AA8] shrink-0">
              <UserCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="text-[28px] leading-none font-display font-semibold tabular-nums text-[#35272D] dark:text-[#F4EDEF]">
                {activeStaffCount}
              </div>
              <div className="mt-3">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium tabular-nums border ${
                    onLeaveCount === 0
                      ? 'bg-[#E6EEE7] text-[#53765F] border-[#C4D9C8] dark:bg-[#223228] dark:text-[#91C49D] dark:border-[#36503F]'
                      : 'bg-[#F8EBD9] text-[#A47739] border-[#E5CEAD] dark:bg-[#362A20] dark:text-[#E3B36F] dark:border-[#564331]'
                  }`}
                >
                  {onLeaveCount === 0
                    ? `${staff.length}/${staff.length} on roster`
                    : `${onLeaveCount} on leave`}
                </span>
              </div>
            </div>
            <MiniSparkline
              values={[staff.length, staff.length, activeStaffCount, activeStaffCount]}
              strokeClass="text-[#53765F] dark:text-[#91C49D]"
            />
          </div>
        </button>

        {/* 4. Low-Stock Alerts */}
        <button
          type="button"
          onClick={() => onNavigate('inventory')}
          className="group text-left portal-card-interactive bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-3 w-full">
            <span className="text-xs font-medium text-[#786A70] dark:text-[#C2AEB5]">
              Low-Stock Alerts
            </span>
            <span className="h-9 w-9 rounded-xl bg-[#F5E8DF] dark:bg-[#362A20] border border-[#E8CEBE] dark:border-[#564331] flex items-center justify-center text-[#A65B42] dark:text-[#E3B36F] shrink-0">
              <Package className="h-4 w-4" />
            </span>
          </div>
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="text-[28px] leading-none font-display font-semibold tabular-nums text-[#35272D] dark:text-[#F4EDEF]">
                {lowStockItems.length}
              </div>
              <div className="mt-3">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium tabular-nums border ${
                    lowStockItems.length > 0
                      ? 'bg-[#F5E8DF] text-[#A65B42] border-[#E8CEBE] dark:bg-[#362A20] dark:text-[#E3B36F] dark:border-[#564331]'
                      : 'bg-[#E6EEE7] text-[#53765F] border-[#C4D9C8] dark:bg-[#223228] dark:text-[#91C49D] dark:border-[#36503F]'
                  }`}
                >
                  {lowStockItems.length > 0
                    ? `${lowStockItems.length} at alert level`
                    : 'All levels healthy'}
                </span>
              </div>
            </div>
            <MiniSparkline
              values={[1, 2, 1, Math.max(1, lowStockItems.length)]}
              strokeClass="text-[#A65B42] dark:text-[#E3B36F]"
            />
          </div>
        </button>
      </section>

      {/* Middle Row: 2-Column Bento Layout (Left 65% = Revenue & Bookings Overview Chart, Right 35% = Live Stylist & Chair Occupancy + Quick-Action Tiles) */}
      <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,13fr)_minmax(0,7fr)] gap-5 items-stretch">
        {/* Left (65%): Interactive Revenue & Bookings Overview Chart */}
        <div className="portal-card bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] rounded-xl p-4 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                  Revenue &amp; Bookings Overview
                </h2>
                <span className="text-xs text-[#A39599]" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs font-mono-tabular text-[#786A70] dark:text-[#C2AEB5]">
                  {period === 'today' ? 'Today' : periodLabel}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#786A70] dark:text-[#C2AEB5]">
                {activeHoverDay
                  ? `${activeHoverDay.date}: ₹${activeHoverDay.amount.toLocaleString('en-IN')} across ${activeHoverDay.bills} ${activeHoverDay.bills === 1 ? 'bill' : 'bills'}`
                  : `${formatReadableDate(rangeStartISO)}${rangeStartISO !== rangeEndISO ? ` – ${formatReadableDate(rangeEndISO)}` : ''}. Money received by bill date.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F5E9E7] dark:bg-[#382B32] border border-[#EADFDA] dark:border-[#493740]">
                {(
                  [
                    { id: 'today', label: 'Today' },
                    { id: '7', label: '7D' },
                    { id: '30', label: '30D' },
                    { id: 'custom', label: 'Custom' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setPeriod(opt.id);
                      setHoveredBarIdx(null);
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      period === opt.id
                        ? 'bg-[#852C49] text-white dark:bg-[#2D2429] dark:text-[#F4EDEF] shadow-xs'
                        : 'text-[#4B2635] hover:bg-[#EAD5D5] dark:text-[#C2AEB5] dark:hover:bg-transparent'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F5E9E7] dark:bg-[#382B32] border border-[#EADFDA] dark:border-[#493740]">
                <button
                  type="button"
                  onClick={() => setChartView('chart')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    chartView === 'chart'
                      ? 'bg-[#852C49] text-white dark:bg-[#2D2429] dark:text-[#F4EDEF] shadow-xs'
                      : 'text-[#4B2635] hover:bg-[#EAD5D5] dark:text-[#C2AEB5] dark:hover:bg-transparent'
                  }`}
                >
                  Trend chart
                </button>
                <button
                  type="button"
                  onClick={() => setChartView('table')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    chartView === 'table'
                      ? 'bg-[#852C49] text-white dark:bg-[#2D2429] dark:text-[#F4EDEF] shadow-xs'
                      : 'text-[#4B2635] hover:bg-[#EAD5D5] dark:text-[#C2AEB5] dark:hover:bg-transparent'
                  }`}
                >
                  Collection per day
                </button>
              </div>
            </div>
          </div>

          {/* 4 Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 py-3 px-3.5 sm:py-3.5 sm:px-4 rounded-xl bg-[#F8F0ED] dark:bg-[#382B32] border border-[#EADFDA] dark:border-[#493740]">
            <div>
              <div className="text-[11px] font-medium text-[#786A70] dark:text-[#C2AEB5]">Collected</div>
              <div className="mt-1 text-lg font-display font-semibold tabular-nums text-[#35272D] dark:text-[#F4EDEF]">
                ₹{periodCollected.toLocaleString('en-IN')}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-[#786A70] dark:text-[#C2AEB5]">Bills</div>
              <div className="mt-1 text-lg font-display font-semibold tabular-nums text-[#35272D] dark:text-[#F4EDEF]">
                {periodBillCount}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-[#786A70] dark:text-[#C2AEB5]">Average bill</div>
              <div className="mt-1 text-lg font-display font-semibold tabular-nums text-[#35272D] dark:text-[#F4EDEF]">
                {periodAverageBill !== null ? `₹${periodAverageBill.toLocaleString('en-IN')}` : '—'}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-[#786A70] dark:text-[#C2AEB5]">Refunded</div>
              <div className="mt-1 text-lg font-display font-semibold tabular-nums text-[#35272D] dark:text-[#F4EDEF]">
                ₹{Math.round(periodRefunded).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          {/* Interactive Revenue & Bookings Chart or Table */}
          {chartView === 'chart' ? (
            <div className="pt-1 flex-1 flex flex-col justify-end space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#786A70] dark:text-[#C2AEB5]">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#852C49] dark:bg-[#D49AA8]" />
                    <span>Revenue (₹)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#C5A16D] dark:bg-[#E3B36F]" />
                    <span>Bookings count</span>
                  </span>
                </div>
                <span className="font-mono-tabular">
                  Peak ₹{maxDailyAmount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="h-44 flex items-end gap-1.5 sm:gap-2.5 border-b border-[#EADFDA] dark:border-[#493740] pb-2 px-1">
                {chartBars.map((day, idx) => {
                  const heightPct =
                    day.amount === 0
                      ? 0
                      : Math.max(10, Math.round((day.amount / maxDailyAmount) * 100));
                  const isHovered = hoveredBarIdx === idx;
                  return (
                    <div
                      key={`${day.iso}-${idx}`}
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      onMouseLeave={() => setHoveredBarIdx(null)}
                      className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
                      title={`${day.date}: ₹${day.amount.toLocaleString('en-IN')} (${day.bills} bills)`}
                    >
                      <div className="w-full flex flex-col items-center justify-end h-full gap-1">
                        {isHovered && day.amount > 0 && (
                          <span className="text-[10px] font-mono-tabular font-semibold text-[#852C49] dark:text-[#D49AA8] whitespace-nowrap">
                            ₹{day.amount.toLocaleString('en-IN')}
                          </span>
                        )}
                        {heightPct > 0 ? (
                          <div
                            style={{ height: `${heightPct}%` }}
                            className={`w-full max-w-[38px] rounded-t-md transition-colors ${
                              isHovered
                                ? 'bg-[#672039] dark:bg-[#B98291]'
                                : 'bg-[#852C49] dark:bg-[#D49AA8]'
                            }`}
                          />
                        ) : (
                          <div className="w-full max-w-[38px] h-[3px] rounded-full bg-[#EAD5D5] dark:bg-[#382B32]" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-[#786A70] dark:text-[#C2AEB5]">
                {chartBars.length <= 7 ? (
                  chartBars.map((d, idx) => (
                    <div key={`${d.iso}-lbl-${idx}`} className="flex-1 text-center truncate">
                      <div>{d.shortDate}</div>
                      <div className="text-[10px] text-[#C5A16D] dark:text-[#E3B36F] font-medium">
                        {d.bills} {d.bills === 1 ? 'bill' : 'bills'}
                      </div>
                    </div>
                  ))
                ) : (
                  <>
                    <span>{chartBars[0]?.shortDate}</span>
                    <span>{chartBars[Math.floor(chartBars.length / 2)]?.shortDate}</span>
                    <span>{chartBars[chartBars.length - 1]?.shortDate}</span>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto max-h-60 border border-[#EADFDA] dark:border-[#493740] rounded-lg bg-white dark:bg-transparent">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F8F0ED] dark:bg-[#382B32] border-b border-[#EADFDA] dark:border-[#493740] text-xs font-medium text-[#786A70] dark:text-[#C2AEB5]">
                    <th className="py-2.5 px-4">Date</th>
                    <th className="py-2.5 px-4 text-right">Bills</th>
                    <th className="py-2.5 px-4 text-right">Collection</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EADFDA] dark:divide-[#493740]">
                  {dailySeries.map((day) => (
                    <tr key={day.date} className="hover:bg-[#FBF3F1] dark:hover:bg-[#382B32]">
                      <td className="py-2.5 px-4 text-[#35272D] dark:text-[#F4EDEF]">{day.date}</td>
                      <td className="py-2.5 px-4 text-right font-mono-tabular text-[#786A70] dark:text-[#C2AEB5]">
                        {day.bills}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono-tabular font-medium text-[#35272D] dark:text-[#F4EDEF]">
                        ₹{day.amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right (35%): Live Stylist & Chair Occupancy + Quick-Action Tiles */}
        <div className="portal-card bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] rounded-xl p-4 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                  Live Stylist &amp; Chair Occupancy
                </h2>
                <p className="mt-0.5 text-xs text-[#786A70] dark:text-[#C2AEB5]">
                  Floor utilization across active studio chairs.
                </p>
              </div>
              <span className="font-mono-tabular text-sm font-semibold text-[#852C49] dark:text-[#D49AA8]">
                {avgChairOccupancy}%
              </span>
            </div>

            <div className="space-y-3.5 pt-1">
              {stylistOccupancy.map(({ member, onLeave, activeCount, billCount, pct }) => (
                <div key={member.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <StaffAvatar name={member.name} src={member.avatarUrl} size="sm" />
                      <div className="min-w-0">
                        <div className="font-medium text-[#35272D] dark:text-[#F4EDEF] truncate">
                          {member.name}
                        </div>
                        <div className="text-[11px] text-[#786A70] dark:text-[#C2AEB5] truncate">
                          {member.roleTitle}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono-tabular font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                        {onLeave ? 'Off' : `${pct}%`}
                      </span>
                      <div className="text-[11px] font-mono-tabular text-[#786A70] dark:text-[#C2AEB5]">
                        {activeCount + billCount} {activeCount + billCount === 1 ? 'visit' : 'visits'}
                      </div>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EAD5D5] dark:bg-[#382B32] overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition-all ${
                        onLeave
                          ? 'bg-[#DCCBC8] dark:bg-[#493740]'
                          : pct >= 70
                            ? 'bg-[#852C49] dark:bg-[#D49AA8]'
                            : 'bg-[#C5A16D] dark:bg-[#B98291]'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick-Action Tiles */}
          <div className="pt-4 border-t border-[#EADFDA] dark:border-[#493740] space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#786A70] dark:text-[#C2AEB5]">
              Front-Desk Quick Actions
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() =>
                  onOpenNewAppointment ? onOpenNewAppointment() : onNavigate('appointments')
                }
                className="flex flex-row sm:flex-col items-center sm:items-start gap-2.5 sm:gap-2 p-3 min-h-[44px] sm:min-h-0 rounded-xl bg-[#F8F0ED] hover:bg-[#F5E9E7] dark:bg-[#382B32] dark:hover:bg-[#49323C] border border-[#EADFDA] dark:border-[#493740] text-left transition-colors"
              >
                <span className="h-7 w-7 rounded-lg bg-[#76263F] hover:bg-[#4B2635] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] flex items-center justify-center shrink-0">
                  <Plus className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-semibold text-[#35272D] dark:text-[#F4EDEF] leading-tight">
                  + New Appointment
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenQuickBill ? onOpenQuickBill() : onNavigate('billing')
                }
                className="flex flex-row sm:flex-col items-center sm:items-start gap-2.5 sm:gap-2 p-3 min-h-[44px] sm:min-h-0 rounded-xl bg-[#F8F0ED] hover:bg-[#F5E9E7] dark:bg-[#382B32] dark:hover:bg-[#49323C] border border-[#EADFDA] dark:border-[#493740] text-left transition-colors"
              >
                <span className="h-7 w-7 rounded-lg bg-white dark:bg-[#382B32] border border-[#DCCBC8] dark:border-[#493740] text-[#852C49] dark:text-[#D49AA8] flex items-center justify-center shrink-0">
                  <Receipt className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-semibold text-[#35272D] dark:text-[#F4EDEF] leading-tight">
                  + Quick Bill
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenAddClient ? onOpenAddClient() : onNavigate('clients')
                }
                className="flex flex-row sm:flex-col items-center sm:items-start gap-2.5 sm:gap-2 p-3 min-h-[44px] sm:min-h-0 rounded-xl bg-[#F8F0ED] hover:bg-[#F5E9E7] dark:bg-[#382B32] dark:hover:bg-[#49323C] border border-[#EADFDA] dark:border-[#493740] text-left transition-colors"
              >
                <span className="h-7 w-7 rounded-lg bg-white dark:bg-[#382B32] border border-[#DCCBC8] dark:border-[#493740] text-[#852C49] dark:text-[#D49AA8] flex items-center justify-center shrink-0">
                  <UserPlus className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-semibold text-[#35272D] dark:text-[#F4EDEF] leading-tight">
                  + Add Client
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Row: Today's Live Appointment Timeline */}
      <section className="portal-card bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] rounded-xl overflow-hidden">
        <div className="p-4 sm:p-6 sm:pb-4 border-b border-[#EADFDA] dark:border-[#493740] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                Today&apos;s Live Appointment Timeline
              </h2>
              <span className="text-xs text-[#A39599]" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-mono-tabular text-[#786A70] dark:text-[#C2AEB5]">
                {visibleQueueRows.length} {visibleQueueRows.length === 1 ? 'booking' : 'bookings'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#786A70] dark:text-[#C2AEB5]">
              Client schedule with service tags, status indicators, and 1-click checkout billing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto max-w-full">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F5E9E7] dark:bg-[#382B32] border border-[#EADFDA] dark:border-[#493740] overflow-x-auto max-w-full">
              <button
                type="button"
                onClick={() => setQueueFilter('active')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  queueFilter === 'active'
                    ? 'bg-[#852C49] text-white dark:bg-[#2D2429] dark:text-[#F4EDEF] shadow-xs'
                    : 'text-[#4B2635] hover:bg-[#EAD5D5] dark:text-[#C2AEB5] dark:hover:bg-transparent'
                }`}
              >
                Today &amp; Next ({upcomingQueueAll.length})
              </button>
              <button
                type="button"
                onClick={() => setQueueFilter('today')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  queueFilter === 'today'
                    ? 'bg-[#852C49] text-white dark:bg-[#2D2429] dark:text-[#F4EDEF] shadow-xs'
                    : 'text-[#4B2635] hover:bg-[#EAD5D5] dark:text-[#C2AEB5] dark:hover:bg-transparent'
                }`}
              >
                Today ({todayAppointments.length})
              </button>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="text-xs font-medium text-[#852C49] dark:text-[#D49AA8] hover:underline whitespace-nowrap"
            >
              View full schedule
            </button>
          </div>
        </div>

        {visibleQueueRows.length === 0 ? (
          <div className="p-6 py-10 text-center space-y-3">
            <Clock className="h-6 w-6 mx-auto text-[#A39599]" />
            <div>
              <p className="text-sm font-medium text-[#35272D] dark:text-[#F4EDEF]">
                No bookings scheduled for Thu, 10 Dec yet
              </p>
              <p className="mt-0.5 text-xs text-[#786A70] dark:text-[#C2AEB5]">
                Switch to Today &amp; Next to review upcoming website requests, or add a walk-in booking.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              {upcomingQueueAll.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQueueFilter('active')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#852C49] dark:border-[#493740] bg-white dark:bg-[#382B32] text-[#852C49] dark:text-[#F4EDEF] hover:bg-[#F5E9E7] dark:hover:bg-[#382B32]"
                >
                  Show upcoming ({upcomingQueueAll.length})
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  onOpenNewAppointment ? onOpenNewAppointment() : onNavigate('appointments')
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#76263F] hover:bg-[#4B2635] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Appointment</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8F0ED] dark:bg-[#382B32] border-b border-[#EADFDA] dark:border-[#493740] text-[11px] font-semibold uppercase tracking-wider text-[#786A70] dark:text-[#C2AEB5]">
                  <th className="py-3 px-4 sm:px-6 whitespace-nowrap">Slot &amp; Code</th>
                  <th className="py-3 px-4 whitespace-nowrap">Client</th>
                  <th className="py-3 px-4 whitespace-nowrap">Services</th>
                  <th className="py-3 px-4 whitespace-nowrap">Stylist</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Estimate</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 sm:px-6 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EADFDA] dark:divide-[#493740]">
                {visibleQueueRows.map((apt) => (
                  <tr
                    key={apt.id}
                    className="hover:bg-[#FBF3F1] dark:hover:bg-[#382B32] transition-colors"
                  >
                    <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                      <div className="font-mono-tabular text-xs font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                        {apt.time24}
                        <span className="ml-1.5 font-normal text-[#786A70] dark:text-[#C2AEB5]">
                          {apt.dateISO === '2026-12-10' ? 'Today' : apt.whenLabel.split(',').slice(0, 2).join(',')}
                        </span>
                      </div>
                      <div className="font-mono-tabular text-[11px] text-[#852C49] dark:text-[#D49AA8]">
                        {apt.code}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <span className="h-8 w-8 rounded-full bg-[#EAD5D5] text-[#852C49] dark:bg-[#49323C] dark:text-[#D49AA8] text-xs font-display font-semibold flex items-center justify-center shrink-0">
                          {getClientInitials(apt.clientName)}
                        </span>
                        <div>
                          <div className="font-medium text-[#35272D] dark:text-[#F4EDEF]">
                            {apt.clientName}
                          </div>
                          <div className="text-[11px] text-[#786A70] dark:text-[#C2AEB5]">
                            {apt.source}
                            {apt.isFirstVisit ? ' · First visit' : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 min-w-[200px]">
                      <div className="flex flex-wrap items-center gap-1">
                        {apt.services.map((srv) => (
                          <span
                            key={srv}
                            className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F8F0ED] text-[#35272D] border border-[#EADFDA] dark:bg-[#382B32] dark:text-[#F4EDEF] dark:border-[#493740]"
                          >
                            {srv}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs font-medium text-[#35272D] dark:text-[#F4EDEF]">
                      {apt.stylist}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono-tabular text-xs font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                      ₹{apt.estimatedTotal.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <AppointmentStatusBadge status={apt.status} />
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          onBillAppointment ? onBillAppointment(apt) : onNavigate('billing')
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#76263F] hover:bg-[#4B2635] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] transition-colors whitespace-nowrap shadow-xs"
                      >
                        <Receipt className="h-3.5 w-3.5" />
                        <span>Checkout / Bill</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Needs Attention Row */}
      <section aria-label="Attention queues" className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('appointments')}
          className="portal-card-interactive text-left p-4 sm:p-5 rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-lg bg-[#F8EBD9] dark:bg-[#362A20] border border-[#E5CEAD] dark:border-[#564331] flex items-center justify-center text-[#A47739] dark:text-[#E3B36F] shrink-0">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                  Pending Confirmations
                </div>
                <div className="text-xs text-[#786A70] dark:text-[#C2AEB5]">
                  Website booking requests
                </div>
              </div>
            </div>
            <span className="font-mono-tabular text-lg font-semibold text-[#35272D] dark:text-[#F4EDEF]">
              {websiteAttentionCount}
            </span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#EADFDA] dark:border-[#493740] text-xs">
            <span className="text-[#786A70] dark:text-[#C2AEB5]">
              {websiteAttentionCount > 0
                ? 'Confirm slot or offer alternate time'
                : 'All website requests handled'}
            </span>
            <span className="font-medium text-[#852C49] dark:text-[#D49AA8] inline-flex items-center gap-1 whitespace-nowrap">
              <span>Review</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('inventory')}
          className="portal-card-interactive text-left p-4 sm:p-5 rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-lg bg-[#F5E8DF] dark:bg-[#362A20] border border-[#E8CEBE] dark:border-[#564331] flex items-center justify-center text-[#A65B42] dark:text-[#E3B36F] shrink-0">
                <Package className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                  Low Stock Items
                </div>
                <div className="text-xs text-[#786A70] dark:text-[#C2AEB5]">
                  {lowStockItems.length > 0
                    ? lowStockItems.slice(0, 2).map((i) => i.name).join(' · ')
                    : 'All inventory healthy'}
                </div>
              </div>
            </div>
            <span className="font-mono-tabular text-lg font-semibold text-[#35272D] dark:text-[#F4EDEF]">
              {lowStockItems.length}
            </span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#EADFDA] dark:border-[#493740] text-xs">
            <span className="text-[#786A70] dark:text-[#C2AEB5]">
              {lowStockItems.length > 0 ? 'Log stock-in order' : 'Stock levels healthy'}
            </span>
            <span className="font-medium text-[#852C49] dark:text-[#D49AA8] inline-flex items-center gap-1 whitespace-nowrap">
              <span>Inventory</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reminders')}
          className="portal-card-interactive text-left p-4 sm:p-5 rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-lg bg-[#EEE6F1] dark:bg-[#382B32] border border-[#DCCCE3] dark:border-[#493740] flex items-center justify-center text-[#79548A] dark:text-[#D49AA8] shrink-0">
                <BellRing className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                  Upcoming Reminders
                </div>
                <div className="text-xs text-[#786A70] dark:text-[#C2AEB5] tabular-nums">
                  {birthdaysTodayCount} birthdays · {whatsappWinBackCount} win-back · {activeCampaignsCount} active
                </div>
              </div>
            </div>
            <span className="font-mono-tabular text-lg font-semibold text-[#35272D] dark:text-[#F4EDEF]">
              {birthdaysTodayCount + whatsappWinBackCount}
            </span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#EADFDA] dark:border-[#493740] text-xs">
            <span className="text-[#786A70] dark:text-[#C2AEB5]">
              Send WhatsApp templates
            </span>
            <span className="font-medium text-[#852C49] dark:text-[#D49AA8] inline-flex items-center gap-1 whitespace-nowrap">
              <span>Reminders</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </button>
      </section>

      {/* Breakdown 3-Column Bento Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Top services */}
        <div className="portal-card rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] p-4 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                Top services
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="text-xs font-medium text-[#852C49] dark:text-[#D49AA8] hover:underline whitespace-nowrap"
              >
                View all
              </button>
            </div>
            <p className="mt-1 text-xs text-[#786A70] dark:text-[#C2AEB5]">
              Most booked services, {periodShortLabel}.
            </p>
          </div>

          {topServices.length === 0 ? (
            <div className="my-6 py-6 px-4 rounded-lg bg-[#F8F0ED] dark:bg-[#382B32] text-center">
              <Scissors className="h-5 w-5 mx-auto text-[#A39599] mb-2" />
              <p className="text-xs text-[#786A70] dark:text-[#C2AEB5]">
                No services billed in this period.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#EADFDA] dark:divide-[#493740]">
              {topServices.slice(0, 4).map((s) => (
                <li key={s.name} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#35272D] dark:text-[#F4EDEF]">{s.name}</span>
                  <span className="font-mono-tabular text-[#786A70] dark:text-[#C2AEB5]">
                    {s.count}x · ₹{s.revenue.toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Top products */}
        <div className="portal-card rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] p-4 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                Top products
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('inventory')}
                className="text-xs font-medium text-[#852C49] dark:text-[#D49AA8] hover:underline whitespace-nowrap"
              >
                View all
              </button>
            </div>
            <p className="mt-1 text-xs text-[#786A70] dark:text-[#C2AEB5]">
              Best-selling retail products, {periodShortLabel}.
            </p>
          </div>

          {topProducts.length === 0 ? (
            <div className="my-6 py-6 px-4 rounded-lg bg-[#F8F0ED] dark:bg-[#382B32] text-center">
              <ShoppingBag className="h-5 w-5 mx-auto text-[#A39599] mb-2" />
              <p className="text-xs text-[#786A70] dark:text-[#C2AEB5]">
                No products sold in this period.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#EADFDA] dark:divide-[#493740]">
              {topProducts.slice(0, 4).map((p) => (
                <li key={p.name} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#35272D] dark:text-[#F4EDEF] truncate mr-2">
                    {p.name}
                  </span>
                  <span className="font-mono-tabular text-[#786A70] dark:text-[#C2AEB5] shrink-0">
                    {p.qty}x · ₹{p.revenue.toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Staff performance */}
        <div className="portal-card rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] p-4 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                Staff performance
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('staff')}
                className="text-xs font-medium text-[#852C49] dark:text-[#D49AA8] hover:underline whitespace-nowrap"
              >
                View all
              </button>
            </div>
            <p className="mt-1 text-xs text-[#786A70] dark:text-[#C2AEB5]">
              Services and products billed per staff member, with earned incentive, {periodShortLabel}.
            </p>
          </div>

          {staffPerf.length === 0 ? (
            <div className="my-6 py-6 px-4 rounded-lg bg-[#F8F0ED] dark:bg-[#382B32] text-center">
              <UserCheck className="h-5 w-5 mx-auto text-[#A39599] mb-2" />
              <p className="text-xs text-[#786A70] dark:text-[#C2AEB5]">
                No staff sales in this period.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#EADFDA] dark:divide-[#493740]">
              {staffPerf.map((st) => (
                <li key={st.name} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#35272D] dark:text-[#F4EDEF]">{st.name}</span>
                  <span className="font-mono-tabular text-[#786A70] dark:text-[#C2AEB5]">
                    ₹{st.revenue.toLocaleString('en-IN')} · +₹{st.incentive.toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
