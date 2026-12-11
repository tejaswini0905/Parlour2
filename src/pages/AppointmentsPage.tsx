import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Columns3,
  Download,
  Info,
  LayoutList,
  MoreHorizontal,
  Pencil,
  Play,
  Plus,
  Receipt,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  Appointment,
  AppointmentSource,
  AppointmentStatus,
  Client,
  SalonService,
  StaffMember,
} from '../types';
import { AppointmentStatusBadge } from '../components/StatusBadge';

export interface AppointmentPrefill {
  clientName: string;
  phone: string;
  stylist?: string;
}

interface AppointmentsPageProps {
  appointments: Appointment[];
  clients: Client[];
  services: SalonService[];
  staff: StaffMember[];
  categories: string[];
  externalOpenCreate?: boolean;
  prefillClient?: AppointmentPrefill | null;
  onConsumeExternalCreate?: () => void;
  onCreateAppointment: (
    apt: Omit<Appointment, 'id' | 'code' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>
  ) => void;
  onUpdateAppointment?: (id: string, patch: Partial<Appointment>) => void;
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onDeleteAppointment: (id: string) => void;
  onBillAppointment?: (apt: Appointment) => void;
  initialSearch?: { query: string; ts: number } | null;
}

type StatusTabKey =
  | 'All'
  | 'Confirmed'
  | 'Pending'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled'
  | 'No-show'
  | 'Expired';

const PRIMARY_STATUS_PILLS: { key: StatusTabKey; label: string; match?: AppointmentStatus }[] = [
  { key: 'All', label: 'All' },
  { key: 'Confirmed', label: 'Confirmed', match: 'Confirmed' },
  { key: 'Pending', label: 'Pending', match: 'Requested' },
  { key: 'In Progress', label: 'In Progress', match: 'In Progress' },
  { key: 'Completed', label: 'Completed', match: 'Completed' },
  { key: 'Cancelled', label: 'Cancelled', match: 'Cancelled' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppointmentsPage({
  appointments,
  clients,
  services,
  staff,
  categories,
  externalOpenCreate,
  prefillClient,
  onConsumeExternalCreate,
  onCreateAppointment,
  onUpdateAppointment,
  onUpdateStatus,
  onDeleteAppointment,
  onBillAppointment,
  initialSearch,
}: AppointmentsPageProps) {
  const [viewMode, setViewMode] = useState<'list' | 'day'>('list');
  const [statusFilter, setStatusFilter] = useState<StatusTabKey>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [codeFilter, setCodeFilter] = useState('');
  const [clientFilter, setClientFilter] = useState('');
  const [dateWindow, setDateWindow] = useState<'Upcoming' | 'Today' | 'All'>('Upcoming');
  const [exactDateFilter, setExactDateFilter] = useState('');
  const [stylistFilter, setStylistFilter] = useState<string>('All stylists');
  const [categoryFilter, setCategoryFilter] = useState<string>('All categories');
  const [showFullAuditCols, setShowFullAuditCols] = useState(false);
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);

  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingAptId, setEditingAptId] = useState<string | null>(null);

  const defaultServiceName =
    services.find((s) => s.name === 'Hair Spa')?.name ?? services[0]?.name ?? '';
  const defaultStylistName = staff[0]?.name || '';

  // Add / Edit Appointment Form State
  const [formClientName, setFormClientName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAge, setFormAge] = useState('');
  const [formDateISO, setFormDateISO] = useState('2026-12-10');
  const [formTime24, setFormTime24] = useState('11:00');
  const [formCategory, setFormCategory] = useState(categories[0] || 'Hair');
  const [formStylist, setFormStylist] = useState(defaultStylistName);
  const [formSelectedServices, setFormSelectedServices] = useState<string[]>(
    defaultServiceName ? [defaultServiceName] : []
  );
  const [formSource, setFormSource] = useState<AppointmentSource>('Walk-in');
  const [formStatus, setFormStatus] = useState<AppointmentStatus>('Confirmed');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');

  const resetModalForNew = (prefill?: AppointmentPrefill | null) => {
    setEditingAptId(null);
    setFormClientName(prefill?.clientName || '');
    setFormPhone(prefill?.phone || '');
    setFormAge('');
    setFormDateISO('2026-12-10');
    setFormTime24('11:00');
    setFormCategory(categories[0] || 'Hair');
    setFormStylist(prefill?.stylist || staff[0]?.name || '');
    setFormSelectedServices(defaultServiceName ? [defaultServiceName] : []);
    setFormSource('Walk-in');
    setFormStatus('Confirmed');
    setFormNotes('');
    setFormError('');
  };

  useEffect(() => {
    if (initialSearch?.query) {
      setSearchQuery(initialSearch.query);
      setStatusFilter('All');
      setDateWindow('All');
      setExactDateFilter('');
      setCategoryFilter('All categories');
      setStylistFilter('All stylists');
      setCodeFilter('');
      setClientFilter('');
      setPage(1);
    }
  }, [initialSearch]);

  useEffect(() => {
    if (externalOpenCreate) {
      resetModalForNew(prefillClient);
      setCreateModalOpen(true);
      onConsumeExternalCreate?.();
    }
  }, [externalOpenCreate, prefillClient, onConsumeExternalCreate]);

  const openNewAppointmentModal = () => {
    resetModalForNew();
    setCreateModalOpen(true);
  };

  const openEditAppointmentModal = (apt: Appointment) => {
    setEditingAptId(apt.id);
    setFormClientName(apt.clientName);
    setFormPhone(apt.phone);
    setFormAge(apt.age ? String(apt.age) : '');
    setFormDateISO(apt.dateISO);
    setFormTime24(apt.time24);
    setFormCategory(apt.category);
    setFormStylist(apt.stylist);
    setFormSelectedServices(apt.services);
    setFormSource(apt.source);
    setFormStatus(apt.status);
    setFormNotes(apt.notes);
    setFormError('');
    setCreateModalOpen(true);
  };

  const statusCounts = useMemo(() => {
    const counts: Record<StatusTabKey, number> = {
      All: appointments.length,
      Confirmed: 0,
      Pending: 0,
      'In Progress': 0,
      Completed: 0,
      Cancelled: 0,
      'No-show': 0,
      Expired: 0,
    };
    appointments.forEach((a) => {
      if (a.status === 'Requested') counts.Pending += 1;
      else if (a.status in counts) counts[a.status as StatusTabKey] += 1;
    });
    return counts;
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      if (statusFilter === 'Pending') {
        if (a.status !== 'Requested') return false;
      } else if (statusFilter !== 'All' && a.status !== statusFilter) {
        return false;
      }

      if (categoryFilter !== 'All categories' && a.category !== categoryFilter) return false;
      if (stylistFilter !== 'All stylists' && a.stylist !== stylistFilter) return false;

      if (exactDateFilter) {
        if (a.dateISO !== exactDateFilter) return false;
      } else {
        if (dateWindow === 'Today' && a.dateISO !== '2026-12-10') return false;
        if (dateWindow === 'Upcoming' && a.dateISO < '2026-12-10') return false;
      }

      if (codeFilter.trim() && !a.code.toLowerCase().includes(codeFilter.trim().toLowerCase())) {
        return false;
      }
      if (
        clientFilter.trim() &&
        !a.clientName.toLowerCase().includes(clientFilter.trim().toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const match =
          a.clientName.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q) ||
          a.code.toLowerCase().includes(q) ||
          a.stylist.toLowerCase().includes(q) ||
          a.services.some((s) => s.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [
    appointments,
    statusFilter,
    categoryFilter,
    stylistFilter,
    exactDateFilter,
    dateWindow,
    codeFilter,
    clientFilter,
    searchQuery,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedRows = filteredAppointments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Live service preview inside 2-column Add/Edit Modal
  const modalServiceSummary = useMemo(() => {
    const chosen = services.filter((s) => formSelectedServices.includes(s.name));
    return {
      total: chosen.reduce((sum, s) => sum + s.price, 0),
      duration: chosen.reduce((sum, s) => sum + s.durationMin, 0),
    };
  }, [services, formSelectedServices]);

  const handleExportCSV = () => {
    const headers = [
      'Sl. No.',
      'When',
      'Code',
      'Client',
      'Phone',
      'Age',
      'Category',
      'Stylist',
      'Services',
      'Status',
      'Source',
      'Notes',
      'Created at',
      'Created by',
      'Updated at',
      'Updated by',
    ];
    const csvRows = [headers.join(',')];
    filteredAppointments.forEach((a, idx) => {
      const cols = [
        String(idx + 1),
        `"${a.whenLabel}"`,
        a.code,
        `"${a.clientName}"`,
        `"${a.phone}"`,
        a.age ? String(a.age) : '',
        a.category,
        `"${a.stylist}"`,
        `"${a.services.join(', ')}"`,
        a.status,
        a.source,
        `"${a.notes.replace(/"/g, '""')}"`,
        `"${a.createdAt}"`,
        a.createdBy,
        `"${a.updatedAt}"`,
        a.updatedBy,
      ];
      csvRows.push(cols.join(','));
    });
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'glaamm-room-appointments.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClientName.trim()) {
      setFormError('Client name is required.');
      return;
    }
    if (!formPhone.trim() || formPhone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (formSelectedServices.length === 0) {
      setFormError('Select at least one service.');
      return;
    }

    const chosenServices = services.filter((s) => formSelectedServices.includes(s.name));
    const estimatedTotal = chosenServices.reduce((sum, s) => sum + s.price, 0);
    const durationMin = chosenServices.reduce((sum, s) => sum + s.durationMin, 0);

    const [hh, mm] = formTime24.split(':').map(Number);
    const period = hh >= 12 ? 'pm' : 'am';
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    const dt = new Date(`${formDateISO}T00:00:00`);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const whenLabel = `${days[dt.getDay()]}, ${dt.getDate()} ${months[dt.getMonth()]}, ${h12}:${String(mm).padStart(2, '0')} ${period}`;

    const existingClient = clients.find(
      (c) => c.mobile.replace(/\s+/g, '') === formPhone.replace(/\s+/g, '')
    );

    const payload = {
      whenLabel,
      dateISO: formDateISO,
      time24: formTime24,
      clientName: formClientName.trim(),
      clientId: existingClient?.id,
      isFirstVisit: !existingClient,
      phone: formPhone.trim(),
      age: formAge ? Number(formAge) : null,
      category: formCategory,
      stylist: formStylist,
      services: formSelectedServices,
      status: formStatus,
      source: formSource,
      notes: formNotes.trim(),
      estimatedTotal,
      durationMin,
    };

    if (editingAptId && onUpdateAppointment) {
      onUpdateAppointment(editingAptId, payload);
      if (selectedApt?.id === editingAptId) {
        setSelectedApt({ ...selectedApt, ...payload });
      }
    } else {
      onCreateAppointment(payload);
    }

    setCreateModalOpen(false);
    setEditingAptId(null);
    setFormError('');
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-[#403536] dark:text-[#F4EDEF]">
              Appointments
            </h1>
            <span
              title="Bookings arrive from your salon website or front desk. Start, complete, or bill directly from any row."
              className="text-[#806E70] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-[#806E70] dark:text-[#C2AEB5]">
            Front-desk schedule — start chairs, complete visits, or generate POS bills in one click.
          </p>
        </div>

        {/* Top Primary Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <div className="inline-flex items-center p-1 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740]">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-[#2D2429] text-[#403536] dark:text-[#F4EDEF] shadow-xs'
                  : 'text-[#806E70] dark:text-[#C2AEB5]'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('day')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'day'
                  ? 'bg-white dark:bg-[#2D2429] text-[#403536] dark:text-[#F4EDEF] shadow-xs'
                  : 'text-[#806E70] dark:text-[#C2AEB5]'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Day</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32] transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={openNewAppointmentModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] transition-colors whitespace-nowrap shadow-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Appointment</span>
          </button>
        </div>
      </div>

      {/* Top Action & Filter Bar: Status Filter Pills + Date / Stylist / Search */}
      <div className="portal-card bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] rounded-xl p-4 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter appointments by status"
            className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0 sm:flex-wrap"
          >
            {PRIMARY_STATUS_PILLS.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setStatusFilter(tab.key);
                    setPage(1);
                  }}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#9A5C6B] text-white border-[#9A5C6B] dark:bg-[#D49AA8] dark:text-[#211B1E] dark:border-[#D49AA8]'
                      : 'bg-[#F4E9E7] dark:bg-[#382B32] text-[#806E70] dark:text-[#C2AEB5] border-[#E8DCD8] dark:border-[#493740] hover:border-[#D9C6C2] hover:text-[#403536]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[11px] font-mono-tabular ${
                      active
                        ? 'bg-white/20 text-white dark:bg-black/15 dark:text-[#211B1E]'
                        : 'bg-[#E8DCD8] text-[#403536] dark:bg-[#382B32] dark:text-[#F4EDEF]'
                    }`}
                  >
                    {statusCounts[tab.key] ?? 0}
                  </span>
                </button>
              );
            })}

            {statusCounts['No-show'] > 0 && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('No-show');
                  setPage(1);
                }}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap ${
                  statusFilter === 'No-show'
                    ? 'bg-[#A64F59] text-white border-[#A64F59] dark:bg-[#E59AA2] dark:text-[#211B1E] dark:border-[#E59AA2]'
                    : 'bg-[#F4E9E7] dark:bg-[#382B32] text-[#806E70] dark:text-[#C2AEB5] border-[#E8DCD8] dark:border-[#493740]'
                }`}
              >
                <span>No-show</span>
                <span className="px-1.5 rounded-full text-[11px] font-mono-tabular bg-black/10 dark:bg-white/10">
                  {statusCounts['No-show']}
                </span>
              </button>
            )}

            {statusCounts.Expired > 0 && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('Expired');
                  setPage(1);
                }}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap ${
                  statusFilter === 'Expired'
                    ? 'bg-[#A16B32] text-white border-[#A16B32] dark:bg-[#E3B36F] dark:text-[#211B1E] dark:border-[#E3B36F]'
                    : 'bg-[#FCF6EC] text-[#A16B32] border-[#EAD4B8] hover:bg-[#F5E6CF] dark:hover:bg-[#463628] dark:bg-[#362A20] dark:text-[#E3B36F] dark:border-[#564331]'
                }`}
              >
                <span>Expired</span>
                <span className="px-1.5 rounded-full text-[11px] font-mono-tabular bg-black/10 dark:bg-white/10">
                  {statusCounts.Expired}
                </span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFullAuditCols((v) => !v)}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] text-[#806E70] dark:text-[#C2AEB5] hover:text-[#403536] dark:hover:text-[#F4EDEF] whitespace-nowrap"
          >
            <Columns3 className="h-3.5 w-3.5" />
            <span>{showFullAuditCols ? 'Compact columns' : 'All 16 audit columns'}</span>
          </button>
        </div>

        {/* Search, Date Selector, Stylist Filter, Category Filter */}
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:flex-1 sm:min-w-[220px]">
            <Search className="h-4 w-4 text-[#806E70] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search client, phone, code or service..."
              className="w-full min-h-[40px] sm:min-h-0 pl-9 pr-3 py-2 text-xs rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF] placeholder:text-[#806E70] focus:outline-none focus:border-[#9A5C6B]"
            />
          </div>

          <select
            aria-label="Date range filter"
            value={dateWindow}
            onChange={(e) => {
              setDateWindow(e.target.value as 'Upcoming' | 'Today' | 'All');
              setExactDateFilter('');
              setPage(1);
            }}
            className="w-full sm:w-auto min-h-[40px] sm:min-h-0 px-3 py-2 text-xs rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF]"
          >
            <option value="Upcoming">Upcoming</option>
            <option value="Today">Today (10 Dec)</option>
            <option value="All">All dates</option>
          </select>

          <div className="flex items-center gap-1 w-full sm:w-auto">
            <input
              type="date"
              aria-label="Exact date selector"
              value={exactDateFilter}
              onChange={(e) => {
                setExactDateFilter(e.target.value);
                setPage(1);
              }}
              className="flex-1 sm:flex-none min-h-[40px] sm:min-h-0 px-2.5 py-1.5 text-xs rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF] font-mono-tabular"
            />
            {exactDateFilter && (
              <button
                type="button"
                onClick={() => setExactDateFilter('')}
                className="p-2 sm:p-1.5 rounded-lg text-[#806E70] hover:text-[#403536] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32]"
                aria-label="Clear exact date"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by stylist"
            value={stylistFilter}
            onChange={(e) => {
              setStylistFilter(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-auto min-h-[40px] sm:min-h-0 px-3 py-2 text-xs rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF]"
          >
            <option value="All stylists">All stylists</option>
            {staff.map((st) => (
              <option key={st.id} value={st.name}>
                {st.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Category filter"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-auto min-h-[40px] sm:min-h-0 px-3 py-2 text-xs rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF]"
          >
            <option value="All categories">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Content: Scannable List Table OR Day Schedule Cards */}
      {viewMode === 'list' ? (
        <div className="portal-card rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] overflow-hidden">
          <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F4E9E7] dark:bg-[#382B32] border-b border-[#E8DCD8] dark:border-[#493740] text-[11px] font-semibold uppercase tracking-wider text-[#806E70] dark:text-[#C2AEB5]">
                  <th className="py-3 px-4 w-12 whitespace-nowrap">Sl.</th>
                  <th className="py-3 px-4 whitespace-nowrap">Time Slot &amp; Code</th>
                  <th className="py-3 px-4 whitespace-nowrap">Client &amp; Phone</th>
                  <th className="py-3 px-4 whitespace-nowrap">Services</th>
                  <th className="py-3 px-4 whitespace-nowrap">Stylist</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Duration</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Price</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  {showFullAuditCols && (
                    <>
                      <th className="py-3 px-3 whitespace-nowrap">Age</th>
                      <th className="py-3 px-3 whitespace-nowrap">Source</th>
                      <th className="py-3 px-3 whitespace-nowrap">Notes</th>
                      <th className="py-3 px-3 whitespace-nowrap">Created at</th>
                      <th className="py-3 px-3 whitespace-nowrap">Created by</th>
                      <th className="py-3 px-3 whitespace-nowrap">Updated at</th>
                      <th className="py-3 px-3 whitespace-nowrap">Updated by</th>
                    </>
                  )}
                  <th className="py-3 px-4 text-right whitespace-nowrap">Quick Actions</th>
                </tr>
                {/* Column Inline Filter Row */}
                <tr className="bg-[#FAF5F3] dark:bg-[#2D2429] border-b border-[#E8DCD8] dark:border-[#493740]">
                  <th className="py-1.5 px-4" />
                  <th className="py-1.5 px-4">
                    <input
                      type="text"
                      value={codeFilter}
                      onChange={(e) => setCodeFilter(e.target.value)}
                      placeholder="Code..."
                      aria-label="Filter by booking code"
                      className="w-28 px-2 py-1 text-xs font-normal rounded border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] text-[#403536] dark:text-[#F4EDEF]"
                    />
                  </th>
                  <th className="py-1.5 px-4">
                    <input
                      type="text"
                      value={clientFilter}
                      onChange={(e) => setClientFilter(e.target.value)}
                      placeholder="Client..."
                      aria-label="Filter by client name"
                      className="w-36 px-2 py-1 text-xs font-normal rounded border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] text-[#403536] dark:text-[#F4EDEF]"
                    />
                  </th>
                  <th colSpan={showFullAuditCols ? 13 : 6} />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DCD8] dark:divide-[#493740]">
                {paginatedRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={showFullAuditCols ? 16 : 9}
                      className="py-12 px-6 text-center"
                    >
                      <p className="text-sm font-medium text-[#403536] dark:text-[#F4EDEF]">
                        No appointments match these filters
                      </p>
                      <p className="mt-1 text-xs text-[#806E70] dark:text-[#C2AEB5]">
                        Reset filters to view all bookings or schedule a new appointment.
                      </p>
                      <div className="mt-3 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setStatusFilter('All');
                            setSearchQuery('');
                            setCodeFilter('');
                            setClientFilter('');
                            setDateWindow('All');
                            setExactDateFilter('');
                            setStylistFilter('All stylists');
                            setCategoryFilter('All categories');
                            setPage(1);
                          }}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#382B32] text-[#403536] dark:text-[#F4EDEF]"
                        >
                          Reset filters
                        </button>
                        <button
                          type="button"
                          onClick={openNewAppointmentModal}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
                        >
                          + New Appointment
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((apt, idx) => {
                    const canStart =
                      apt.status === 'Requested' ||
                      apt.status === 'Confirmed' ||
                      apt.status === 'Expired';
                    const canComplete =
                      apt.status !== 'Completed' &&
                      apt.status !== 'Cancelled' &&
                      apt.status !== 'No-show';

                    return (
                      <tr
                        key={apt.id}
                        onClick={() => setSelectedApt(apt)}
                        className="cursor-pointer hover:bg-[#F4E9E7] dark:hover:bg-[#382B32] transition-colors"
                      >
                        <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#806E70]">
                          {(currentPage - 1) * pageSize + idx + 1}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-medium text-[#403536] dark:text-[#F4EDEF] tabular-nums text-xs">
                            {apt.whenLabel}
                          </div>
                          <div className="font-mono-tabular text-[11px] font-medium text-[#9A5C6B] dark:text-[#D49AA8] mt-0.5">
                            {apt.code}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <span className="h-8 w-8 rounded-full bg-[#E8D1D1] text-[#9A5C6B] dark:bg-[#49323C] dark:text-[#D49AA8] text-xs font-display font-semibold flex items-center justify-center shrink-0">
                              {getInitials(apt.clientName)}
                            </span>
                            <div>
                              <div className="font-medium text-[#403536] dark:text-[#F4EDEF]">
                                {apt.clientName}
                              </div>
                              <div className="font-mono-tabular text-xs text-[#806E70] dark:text-[#C2AEB5] mt-0.5">
                                {apt.phone}
                                {apt.isFirstVisit ? ' · First visit' : ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 min-w-[190px]">
                          <div className="flex flex-wrap items-center gap-1">
                            {apt.services.map((srv) => (
                              <span
                                key={srv}
                                className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F4E9E7] text-[#403536] border border-[#E8DCD8] dark:bg-[#382B32] dark:text-[#F4EDEF] dark:border-[#493740]"
                              >
                                {srv}
                              </span>
                            ))}
                          </div>
                          <div className="text-[11px] text-[#806E70] mt-1">
                            {apt.category} · {apt.source}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs font-medium text-[#403536] dark:text-[#F4EDEF]">
                          {apt.stylist}
                        </td>
                        <td className="py-3.5 px-3 text-right whitespace-nowrap font-mono-tabular text-xs text-[#806E70] dark:text-[#C2AEB5]">
                          {apt.durationMin} min
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono-tabular text-xs font-semibold text-[#403536] dark:text-[#F4EDEF]">
                          ₹{apt.estimatedTotal.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <AppointmentStatusBadge status={apt.status} />
                        </td>
                        {showFullAuditCols && (
                          <>
                            <td className="py-3.5 px-3 font-mono-tabular text-xs text-[#806E70]">
                              {apt.age ?? '—'}
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap text-xs text-[#806E70]">
                              {apt.source}
                            </td>
                            <td className="py-3.5 px-3 text-xs text-[#806E70] max-w-[160px] truncate">
                              {apt.notes || '—'}
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap font-mono-tabular text-xs text-[#806E70]">
                              {apt.createdAt}
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap text-xs text-[#806E70]">
                              {apt.createdBy}
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap font-mono-tabular text-xs text-[#806E70]">
                              {apt.updatedAt}
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap text-xs text-[#806E70]">
                              {apt.updatedBy}
                            </td>
                          </>
                        )}
                        <td
                          className="py-3.5 px-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {canStart && (
                              <button
                                type="button"
                                onClick={() => onUpdateStatus(apt.id, 'In Progress')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-[#F4E9E7] text-[#854C5B] border border-[#C99A9B]/45 hover:bg-[#E8D1D1] dark:hover:bg-[#573B47] dark:bg-[#49323C] dark:text-[#D49AA8] dark:border-[#5E4350] transition-colors"
                              >
                                <Play className="h-3 w-3" />
                                <span>Start</span>
                              </button>
                            )}
                            {canComplete && (
                              <button
                                type="button"
                                onClick={() => onUpdateStatus(apt.id, 'Completed')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-[#EDF4EF] text-[#527B60] border border-[#C6DCCD] hover:bg-[#DCEBE1] dark:hover:bg-[#2C4033] dark:bg-[#223228] dark:text-[#91C49D] dark:border-[#36503F] transition-colors"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                <span>Complete</span>
                              </button>
                            )}
                            {onBillAppointment && (
                              <button
                                type="button"
                                onClick={() => onBillAppointment(apt)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] transition-colors"
                              >
                                <Receipt className="h-3 w-3" />
                                <span>Generate Bill</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditAppointmentModal(apt)}
                              className="p-1.5 rounded-md text-[#806E70] hover:bg-[#F4E9E7] hover:text-[#403536] dark:text-[#C2AEB5] dark:hover:bg-[#382B32]"
                              aria-label={`Edit ${apt.code}`}
                              title="Edit appointment"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedApt(apt)}
                              className="p-1.5 rounded-md text-[#806E70] hover:bg-[#F4E9E7] hover:text-[#403536] dark:text-[#C2AEB5] dark:hover:bg-[#382B32]"
                              aria-label={`Inspect ${apt.code}`}
                              title="Open details"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Accurate Pagination Footer */}
          <div className="px-4 py-3 border-t border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] flex flex-wrap items-center justify-between gap-3 text-xs text-[#806E70] dark:text-[#C2AEB5]">
            <div className="tabular-nums">
              {filteredAppointments.length === 0
                ? 'Showing 0 of 0'
                : `Showing ${(currentPage - 1) * pageSize + 1}–${Math.min(
                    currentPage * pageSize,
                    filteredAppointments.length
                  )} of ${filteredAppointments.length}`}
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-1.5">
                <span>Rows</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="px-2 py-1 rounded border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] text-[#403536] dark:text-[#F4EDEF]"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </label>

              <div className="flex items-center gap-1.5 tabular-nums">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] disabled:opacity-45"
                >
                  Prev
                </button>
                <span>
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] disabled:opacity-45"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Day Schedule Cards View */
        <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
                Stylist Schedule Board
              </h2>
              <p className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                Shift hours 10:00 – 20:00 · Start, complete, or bill directly from any stylist card.
              </p>
            </div>
          </div>

          {filteredAppointments.length === 0 && (
            <div className="rounded-lg border border-dashed border-[#D9C6C2] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                No scheduled bookings match the current filters.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('All');
                    setSearchQuery('');
                    setDateWindow('All');
                    setExactDateFilter('');
                    setStylistFilter('All stylists');
                    setCategoryFilter('All categories');
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
                >
                  Reset filters
                </button>
                <button
                  type="button"
                  onClick={openNewAppointmentModal}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
                >
                  + New Appointment
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {staff.map((st) => {
              const stylistBookings = filteredAppointments.filter((a) => a.stylist === st.name);
              return (
                <div
                  key={st.id}
                  className="rounded-xl border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] p-4 space-y-3"
                >
                  <div className="pb-2.5 border-b border-[#E8DCD8] dark:border-[#493740] flex items-center justify-between">
                    <div>
                      <div className="text-sm font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
                        {st.name}
                      </div>
                      <div className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                        {st.roleTitle}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-xs font-medium text-[#806E70]">
                      {stylistBookings.length}
                    </span>
                  </div>

                  {stylistBookings.length === 0 ? (
                    <div className="py-5 text-center space-y-2">
                      <p className="text-xs text-[#806E70]">
                        No scheduled bookings in current filter.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          resetModalForNew({ clientName: '', phone: '', stylist: st.name });
                          setCreateModalOpen(true);
                        }}
                        className="text-xs font-medium text-[#9A5C6B] dark:text-[#D49AA8] hover:underline"
                      >
                        + Book with {st.name.split(' ')[0]}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {stylistBookings.map((apt) => {
                        const canStart =
                          apt.status === 'Requested' ||
                          apt.status === 'Confirmed' ||
                          apt.status === 'Expired';
                        const canComplete =
                          apt.status !== 'Completed' &&
                          apt.status !== 'Cancelled' &&
                          apt.status !== 'No-show';
                        return (
                          <div
                            key={apt.id}
                            onClick={() => setSelectedApt(apt)}
                            className="cursor-pointer p-3.5 rounded-lg bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] hover:border-[#9A5C6B] transition-colors space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono-tabular text-xs font-semibold text-[#9A5C6B] dark:text-[#D49AA8]">
                                {apt.time24} · {apt.code}
                              </span>
                              <AppointmentStatusBadge status={apt.status} />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-[#403536] dark:text-[#F4EDEF]">
                                {apt.clientName}
                              </div>
                              <div className="text-xs font-mono-tabular text-[#806E70] dark:text-[#C2AEB5]">
                                {apt.phone}
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {apt.services.map((srv) => (
                                <span
                                  key={srv}
                                  className="px-2 py-0.5 rounded text-[11px] bg-[#F4E9E7] text-[#403536] dark:bg-[#382B32] dark:text-[#F4EDEF]"
                                >
                                  {srv}
                                </span>
                              ))}
                            </div>
                            <div className="flex items-center justify-between text-xs pt-1 border-t border-[#E8DCD8] dark:border-[#493740] tabular-nums">
                              <span className="text-[#806E70] flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {apt.durationMin} min
                              </span>
                              <span className="font-mono-tabular font-semibold text-[#403536] dark:text-[#F4EDEF]">
                                ₹{apt.estimatedTotal.toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div
                              className="flex flex-wrap items-center gap-1.5 pt-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {canStart && (
                                <button
                                  type="button"
                                  onClick={() => onUpdateStatus(apt.id, 'In Progress')}
                                  className="px-2 py-1 rounded text-[11px] font-medium bg-[#F4E9E7] text-[#854C5B] border border-[#C99A9B]/45 dark:bg-[#49323C] dark:text-[#D49AA8]"
                                >
                                  Start
                                </button>
                              )}
                              {canComplete && (
                                <button
                                  type="button"
                                  onClick={() => onUpdateStatus(apt.id, 'Completed')}
                                  className="px-2 py-1 rounded text-[11px] font-medium bg-[#EDF4EF] text-[#527B60] border border-[#C6DCCD] dark:bg-[#223228] dark:text-[#91C49D]"
                                >
                                  Complete
                                </button>
                              )}
                              {onBillAppointment && (
                                <button
                                  type="button"
                                  onClick={() => onBillAppointment(apt)}
                                  className="ml-auto px-2.5 py-1 rounded text-[11px] font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
                                >
                                  Generate Bill
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Appointment Detail & Workflow Drawer */}
      {selectedApt && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#211B1E]/55">
          <div className="w-[95vw] sm:w-full max-w-md bg-white dark:bg-[#2D2429] h-full border-l border-[#E8DCD8] dark:border-[#493740] flex flex-col shadow-2xl">
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#E8DCD8] dark:border-[#493740] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-mono-tabular font-semibold text-[#9A5C6B] dark:text-[#D49AA8]">
                  {selectedApt.code}
                </div>
                <h2 className="text-lg font-display font-semibold text-[#403536] dark:text-[#F4EDEF] truncate">
                  {selectedApt.clientName}
                </h2>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const aptToEdit = selectedApt;
                    setSelectedApt(null);
                    openEditAppointmentModal(aptToEdit);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[38px] sm:min-h-0 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF] hover:bg-[#F4E9E7]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedApt(null)}
                  className="p-2 rounded-lg text-[#806E70] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32]"
                  aria-label="Close drawer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-sm">
              <div className="flex items-center justify-between">
                <AppointmentStatusBadge status={selectedApt.status} />
                <span className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                  {selectedApt.source}
                  {selectedApt.isFirstVisit ? ' · First visit' : ''}
                </span>
              </div>

              <div className="rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] p-4 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#806E70] dark:text-[#C2AEB5]">When</span>
                  <span className="font-medium text-[#403536] dark:text-[#F4EDEF] tabular-nums">
                    {selectedApt.whenLabel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#806E70] dark:text-[#C2AEB5]">Phone</span>
                  <span className="font-mono-tabular text-[#403536] dark:text-[#F4EDEF]">
                    {selectedApt.phone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#806E70] dark:text-[#C2AEB5]">Category</span>
                  <span className="text-[#403536] dark:text-[#F4EDEF]">{selectedApt.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#806E70] dark:text-[#C2AEB5]">Stylist</span>
                  <span className="font-medium text-[#403536] dark:text-[#F4EDEF]">
                    {selectedApt.stylist}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#806E70] dark:text-[#C2AEB5]">Estimated total</span>
                  <span className="font-mono-tabular font-semibold text-[#403536] dark:text-[#F4EDEF]">
                    ₹{selectedApt.estimatedTotal.toLocaleString('en-IN')} ({selectedApt.durationMin} min)
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#806E70] dark:text-[#C2AEB5] mb-2">
                  Services booked
                </h3>
                <ul className="space-y-1.5">
                  {selectedApt.services.map((srv) => (
                    <li
                      key={srv}
                      className="px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] text-xs font-medium text-[#403536] dark:text-[#F4EDEF]"
                    >
                      {srv}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#806E70] dark:text-[#C2AEB5] mb-1">
                  Booking notes
                </h3>
                <p className="text-xs text-[#403536] dark:text-[#F4EDEF] p-3 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740]">
                  {selectedApt.notes || 'No notes recorded.'}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E8DCD8] dark:border-[#493740] text-[11px] text-[#806E70] space-y-1">
                <div>
                  Created: {selectedApt.createdAt} · by {selectedApt.createdBy}
                </div>
                <div>
                  Updated: {selectedApt.updatedAt} · by {selectedApt.updatedBy}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] space-y-2">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(selectedApt.id, 'Confirmed');
                    setSelectedApt({ ...selectedApt, status: 'Confirmed' });
                  }}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#54758C] hover:bg-[#446175] text-white dark:bg-[#94BBD4] dark:hover:bg-[#7FAAC6] dark:text-[#211B1E]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Confirm</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(selectedApt.id, 'In Progress');
                    setSelectedApt({ ...selectedApt, status: 'In Progress' });
                  }}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Start</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(selectedApt.id, 'Completed');
                    const completedApt = { ...selectedApt, status: 'Completed' as AppointmentStatus };
                    setSelectedApt(completedApt);
                    if (onBillAppointment) {
                      onBillAppointment(completedApt);
                      setSelectedApt(null);
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#527B60] hover:bg-[#42664E] text-white dark:bg-[#91C49D] dark:hover:bg-[#7DB38A] dark:text-[#211B1E]"
                >
                  <Receipt className="h-3.5 w-3.5" />
                  <span>Complete</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(selectedApt.id, 'No-show');
                    setSelectedApt({ ...selectedApt, status: 'No-show' });
                  }}
                  className="px-2.5 py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] text-[#A64F59] dark:text-[#E59AA2]"
                >
                  No-show
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(selectedApt.id, 'Cancelled');
                    setSelectedApt({ ...selectedApt, status: 'Cancelled' });
                  }}
                  className="px-2.5 py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] text-[#403536] dark:text-[#F4EDEF]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAppointment(selectedApt.id);
                    setSelectedApt(null);
                  }}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium border border-[#E8C5C9] dark:border-[#5E3841] bg-[#FBF1F2] dark:bg-[#3B2329] text-[#A64F59] dark:text-[#E59AA2]"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clean 2-Column Add / Edit Appointment Modal */}
      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211B1E]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-apt-title"
        >
          <form
            onSubmit={handleSubmitForm}
            className="w-[95vw] sm:w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#E8DCD8] dark:border-[#493740] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2
                  id="new-apt-title"
                  className="text-lg font-display font-semibold text-[#403536] dark:text-[#F4EDEF]"
                >
                  {editingAptId ? 'Edit Appointment' : 'New Appointment'}
                </h2>
                <p className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                  Complete client details, select services &amp; stylist, and confirm date/time.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="p-2 sm:p-1.5 rounded-lg text-[#806E70] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32] shrink-0"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-sm">
              {formError && (
                <div className="p-3 rounded-lg bg-[#FBF1F2] dark:bg-[#3B2329] border border-[#E8C5C9] dark:border-[#5E3841] text-xs text-[#A64F59] dark:text-[#E59AA2]">
                  {formError}
                </div>
              )}

              {/* 2-Column Grid: Left = Client Details + Date/Time & Notes, Right = Service & Stylist Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-5">
                  {/* Group 1: Client Details */}
                  <div className="space-y-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#806E70]">
                      1. Client Details
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                        Client name *
                      </label>
                      <input
                        type="text"
                        required
                        list="existing-clients-list"
                        value={formClientName}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormClientName(val);
                          const match = clients.find(
                            (c) => c.name.toLowerCase() === val.toLowerCase()
                          );
                          if (match) setFormPhone(match.mobile);
                        }}
                        placeholder="Select or type client name"
                        className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                      />
                      <datalist id="existing-clients-list">
                        {clients.map((c) => (
                          <option key={c.id} value={c.name} />
                        ))}
                      </datalist>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                          Mobile number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={formPhone}
                          onChange={(e) => setFormPhone(e.target.value)}
                          placeholder="90000 00000"
                          className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                          Age
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={110}
                          value={formAge}
                          onChange={(e) => setFormAge(e.target.value)}
                          placeholder="—"
                          className="w-full px-2.5 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                        Booking source
                      </label>
                      <select
                        value={formSource}
                        onChange={(e) => setFormSource(e.target.value as AppointmentSource)}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                      >
                        <option value="Walk-in">Walk-in</option>
                        <option value="Phone">Phone</option>
                        <option value="Website">Website</option>
                        <option value="Instagram">Instagram</option>
                      </select>
                    </div>
                  </div>

                  {/* Group 3: Date/Time & Notes */}
                  <div className="space-y-3 pt-4 border-t border-[#E8DCD8] dark:border-[#493740]">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#806E70]">
                      3. Date/Time &amp; Notes
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                          Date
                        </label>
                        <input
                          type="date"
                          value={formDateISO}
                          onChange={(e) => setFormDateISO(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                          Time
                        </label>
                        <input
                          type="time"
                          value={formTime24}
                          onChange={(e) => setFormTime24(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                        Notes
                      </label>
                      <textarea
                        rows={2}
                        value={formNotes}
                        onChange={(e) => setFormNotes(e.target.value)}
                        placeholder="Preferences, patch test notes, or bridal trial details"
                        className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                      />
                    </div>
                  </div>
                </div>

                {/* Group 2: Service & Stylist Selection */}
                <div className="space-y-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#806E70]">
                    2. Service &amp; Stylist Selection
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                        Category
                      </label>
                      <select
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                      >
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                        Status
                      </label>
                      <select
                        value={formStatus}
                        onChange={(e) => setFormStatus(e.target.value as AppointmentStatus)}
                        className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Requested">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                      Assigned stylist
                    </label>
                    <select
                      value={formStylist}
                      onChange={(e) => setFormStylist(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                    >
                      {staff.map((st) => (
                        <option key={st.id} value={st.name}>
                          {st.name} · {st.roleTitle}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-[#806E70] dark:text-[#C2AEB5]">
                        Services *
                      </label>
                      <span className="text-[11px] font-mono-tabular text-[#806E70]">
                        {formSelectedServices.length} selected · {modalServiceSummary.duration} min · ₹
                        {modalServiceSummary.total.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5 max-h-56 overflow-y-auto p-2.5 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]">
                      {services.map((srv) => {
                        const checked = formSelectedServices.includes(srv.name);
                        return (
                          <label
                            key={srv.id}
                            className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-md cursor-pointer text-xs transition-colors ${
                              checked
                                ? 'bg-white dark:bg-[#382B32] border border-[#9A5C6B]/30 dark:border-[#D49AA8]/40'
                                : 'hover:bg-white dark:hover:bg-[#382B32] border border-transparent'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setFormSelectedServices((prev) => [...prev, srv.name]);
                                  } else {
                                    setFormSelectedServices((prev) =>
                                      prev.filter((item) => item !== srv.name)
                                    );
                                  }
                                }}
                              />
                              <span className="truncate font-medium text-[#403536] dark:text-[#F4EDEF]">
                                {srv.name}
                              </span>
                            </span>
                            <span className="font-mono-tabular text-[#806E70] dark:text-[#C2AEB5] shrink-0">
                              {srv.durationMin}m · ₹{srv.price.toLocaleString('en-IN')}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-t border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="text-xs font-mono-tabular text-[#806E70] dark:text-[#C2AEB5]">
                Est. Total:{' '}
                <span className="font-semibold text-[#403536] dark:text-[#F4EDEF]">
                  ₹{modalServiceSummary.total.toLocaleString('en-IN')}
                </span>{' '}
                ({modalServiceSummary.duration} min)
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] text-[#403536] dark:text-[#F4EDEF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-semibold bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
                >
                  {editingAptId ? 'Save changes' : 'Save appointment'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
