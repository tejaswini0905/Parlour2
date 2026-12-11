import { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  Info,
  LayoutGrid,
  LayoutList,
  Link2,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Appointment, BillRecord, RouteId, StaffMember, UserAccount } from '../types';
import { StaffAvatar } from '../components/BrandMark';

interface StaffPageProps {
  staff: StaffMember[];
  users: UserAccount[];
  jobTitles: string[];
  appointments?: Appointment[];
  bills?: BillRecord[];
  onAddStaff: (st: Omit<StaffMember, 'id'>) => void;
  onUpdateStaff: (id: string, patch: Partial<StaffMember>) => void;
  onDeleteStaff: (id: string) => void;
  onNavigate: (route: RouteId) => void;
  onOpenUser?: (userId: string) => void;
  initialSearch?: { query: string; ts: number } | null;
}

type AvailabilityStatus = 'On Duty' | 'On Leave' | 'Busy';

const AVAILABILITY_STYLES: Record<
  AvailabilityStatus,
  { badge: string; dot: string }
> = {
  'On Duty': {
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-[#132A1E] dark:text-[#6EE7B7] dark:border-[#1E4732]',
    dot: 'bg-emerald-600 dark:bg-[#6EE7B7]',
  },
  Busy: {
    badge:
      'bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-[#251A3A] dark:text-[#C4B5FD] dark:border-[#3F2D63]',
    dot: 'bg-violet-600 dark:bg-[#C4B5FD]',
  },
  'On Leave': {
    badge:
      'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-[#2E2212] dark:text-[#F6C478] dark:border-[#523B1B]',
    dot: 'bg-amber-500 dark:bg-[#F6C478]',
  },
};

export function StaffPage({
  staff,
  users,
  jobTitles,
  appointments = [],
  bills = [],
  onAddStaff,
  onUpdateStaff,
  onDeleteStaff,
  onNavigate,
  onOpenUser,
  initialSearch,
}: StaffPageProps) {
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [reassignTarget, setReassignTarget] = useState<StaffMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);

  useEffect(() => {
    if (initialSearch?.query) {
      setSearchQuery(initialSearch.query);
    }
  }, [initialSearch]);

  // Add / Edit Form
  const [formName, setFormName] = useState('');
  const [formRoleTitle, setFormRoleTitle] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formLinkedUserId, setFormLinkedUserId] = useState(users[0]?.id || '');
  const [formHours, setFormHours] = useState('Mon–Sat 10:00–20:00');
  const [formOffDay, setFormOffDay] = useState('off Sun');
  const [formLeave, setFormLeave] = useState('—');
  const [formSalary, setFormSalary] = useState('30000');
  const [formSvcPct, setFormSvcPct] = useState('10');
  const [formProdPct, setFormProdPct] = useState('5');

  const staffStats = useMemo(() => {
    const map = new Map<
      string,
      { status: AvailabilityStatus; bookings: number; revenue: number; earnedIncentive: number }
    >();
    const billedAptIds = new Set(
      bills.filter((b) => b.status !== 'Refunded' && b.appointmentId).map((b) => b.appointmentId!)
    );

    staff.forEach((member) => {
      const hasLeave = Boolean(member.leave && member.leave.trim() !== '—' && member.leave.trim() !== '');
      const hasInProgress = appointments.some(
        (a) => a.stylist === member.name && a.status === 'In Progress'
      );
      const status: AvailabilityStatus = hasLeave
        ? 'On Leave'
        : hasInProgress
          ? 'Busy'
          : 'On Duty';

      const completedUnbilledApts = appointments.filter(
        (a) => a.stylist === member.name && a.status === 'Completed' && !billedAptIds.has(a.id)
      );
      const activeApts = appointments.filter(
        (a) =>
          a.stylist === member.name &&
          a.status !== 'Cancelled' &&
          a.status !== 'No-show'
      );

      let revenue = completedUnbilledApts.reduce((sum, a) => sum + a.estimatedTotal, 0);
      let earnedIncentive = Math.round(revenue * (member.serviceIncentivePct / 100));
      let bookings = activeApts.length;

      bills.forEach((bill) => {
        if (bill.status === 'Refunded') return;
        bill.items?.forEach((it) => {
          if (it.staffName === member.name) {
            const lineTotal = it.qty * it.unitPrice;
            revenue += lineTotal;
            if (!bill.appointmentId) bookings += 1;
            const pct =
              it.type === 'product'
                ? member.productIncentivePct
                : member.serviceIncentivePct;
            earnedIncentive += Math.round(lineTotal * (pct / 100));
          }
        });
      });

      map.set(member.id, { status, bookings, revenue, earnedIncentive });
    });

    return map;
  }, [staff, appointments, bills]);

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return staff;
    return staff.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.roleTitle.toLowerCase().includes(q) ||
        (s.phone || '').toLowerCase().includes(q)
    );
  }, [staff, searchQuery]);

  const openAddModal = () => {
    setEditingStaff(null);
    setFormName('');
    setFormRoleTitle('Hair & Beauty Specialist');
    setFormPhone('');
    setFormLinkedUserId(users[0]?.id || '');
    setFormHours('Mon–Sat 10:00–20:00');
    setFormOffDay('off Sun');
    setFormLeave('—');
    setFormSalary('28000');
    setFormSvcPct('10');
    setFormProdPct('5');
    setModalOpen(true);
  };

  const openEditModal = (st: StaffMember) => {
    setEditingStaff(st);
    setFormName(st.name);
    setFormRoleTitle(st.roleTitle);
    setFormPhone(st.phone || '');
    setFormLinkedUserId(st.linkedUserId);
    setFormHours(st.hours);
    setFormOffDay(st.offDay);
    setFormLeave(st.leave);
    setFormSalary(String(st.baseSalary));
    setFormSvcPct(String(st.serviceIncentivePct));
    setFormProdPct(String(st.productIncentivePct));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const matchedUser = users.find((u) => u.id === formLinkedUserId);

    const payload: Omit<StaffMember, 'id'> = {
      name: formName.trim(),
      roleTitle: formRoleTitle.trim() || 'Salon Specialist',
      avatarUrl: editingStaff?.avatarUrl || '',
      linkedUserId: matchedUser?.id || formLinkedUserId,
      linkedUserName: matchedUser?.name || formName.trim(),
      hours: formHours.trim() || 'Mon–Sat 10:00–20:00',
      offDay: formOffDay.trim() || 'off Sun',
      leave: formLeave.trim() || '—',
      baseSalary: Math.max(0, Number(formSalary) || 0),
      serviceIncentivePct: Math.max(0, Number(formSvcPct) || 0),
      productIncentivePct: Math.max(0, Number(formProdPct) || 0),
      ...(formPhone.trim() ? { phone: formPhone.trim() } : { phone: undefined }),
    };

    if (editingStaff) {
      onUpdateStaff(editingStaff.id, payload);
    } else {
      onAddStaff(payload);
    }
    setModalOpen(false);
  };

  const onDutyCount = Array.from(staffStats.values()).filter((s) => s.status !== 'On Leave').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-stone-900 dark:text-[#F5F5F4]">
              Staff
            </h1>
            <span
              title="Staff profiles connect bookings, retail sales, and payroll incentives to user accounts."
              className="text-stone-400 cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-stone-500 dark:text-[#A19B95] tabular-nums">
            {staff.length} specialists · {onDutyCount} active on roster. Linked logins keep bookings and incentives aligned.
          </p>
        </div>

        <div className="w-full sm:w-auto flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="relative w-full sm:w-56">
            <Search className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search staff or role..."
              aria-label="Search staff"
              className="w-full pl-8 pr-3 py-1.5 min-h-[40px] sm:min-h-0 text-xs rounded-lg border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] text-stone-900 dark:text-[#F5F5F4] placeholder:text-stone-400 focus:outline-none focus:border-[#6B1D2F]"
            />
          </div>

          <div
            role="group"
            aria-label="Staff view mode"
            className="inline-flex items-center p-1 rounded-lg bg-stone-100 dark:bg-[#221F1D] border border-stone-200 dark:border-[#322E2B]"
          >
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] sm:min-h-0 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-[#171514] text-stone-900 dark:text-[#F5F5F4] shadow-xs'
                  : 'text-stone-500 dark:text-[#A19B95]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] sm:min-h-0 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-[#171514] text-stone-900 dark:text-[#F5F5F4] shadow-xs'
                  : 'text-stone-500 dark:text-[#A19B95]'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" />
              <span>Directory</span>
            </button>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white transition-colors whitespace-nowrap shadow-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add staff</span>
          </button>
        </div>
      </div>

      {/* Cards View */}
      {filteredStaff.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-10 text-center space-y-3">
          <p className="text-sm font-medium text-stone-900 dark:text-[#F5F5F4]">
            {staff.length === 0 ? 'No staff members added yet' : 'No staff members match your search'}
          </p>
          <p className="text-xs text-stone-500 dark:text-[#A19B95]">
            {staff.length === 0
              ? 'Add your stylists and specialists to assign appointments and track incentives.'
              : 'Clear your search query or add a new staff member.'}
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#1D1B1A]"
              >
                Reset search
              </button>
            )}
            <button
              type="button"
              onClick={openAddModal}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] text-white"
            >
              + Add staff
            </button>
          </div>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredStaff.map((member) => {
            const stat = staffStats.get(member.id) ?? {
              status: 'On Duty' as AvailabilityStatus,
              bookings: 0,
              revenue: 0,
              earnedIncentive: 0,
            };
            const linkedUser = users.find((u) => u.id === member.linkedUserId);
            const statusStyle = AVAILABILITY_STYLES[stat.status];

            return (
              <article
                key={member.id}
                className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-5"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <StaffAvatar name={member.name} src={member.avatarUrl} size="lg" />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F5F5F4] truncate">
                          {member.name}
                        </h2>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${statusStyle.badge}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                            aria-hidden="true"
                          />
                          <span>{stat.status}</span>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-stone-100 dark:bg-[#23201E] border border-stone-200/80 dark:border-[#342F2D] font-medium text-stone-700 dark:text-[#D5CEC7]">
                          {member.roleTitle}
                        </span>
                        <span className="inline-flex items-center gap-1 text-stone-500 dark:text-[#A19B95] font-mono-tabular">
                          <Phone className="h-3 w-3 text-stone-400" />
                          <span>{member.phone || linkedUser?.email || 'No phone on file'}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(member)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] text-stone-700 dark:text-[#D5CEC7] hover:bg-stone-50 dark:hover:bg-[#23201E] transition-colors"
                      aria-label={`Edit ${member.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(member)}
                      className="p-1.5 rounded-lg text-stone-400 hover:bg-red-50 hover:text-red-700 dark:hover:bg-[#2D1517] dark:hover:text-[#FCA5A5] transition-colors"
                      aria-label={`Delete ${member.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Commission & Performance Summary Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 p-3.5 rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-stone-200/80 dark:border-[#2B2725]">
                  <div>
                    <div className="text-[11px] text-stone-500 dark:text-[#8E8780]">Base Salary</div>
                    <div className="mt-0.5 text-sm font-display font-semibold tabular-nums text-stone-900 dark:text-[#F5F5F4]">
                      ₹{member.baseSalary.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-stone-500 dark:text-[#8E8780]">Commission</div>
                    <div className="mt-0.5 text-xs font-mono-tabular font-semibold text-stone-900 dark:text-[#F5F5F4]">
                      {member.serviceIncentivePct}% svc · {member.productIncentivePct}% prod
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <div className="text-[11px] text-stone-500 dark:text-[#8E8780]">Bookings / Est.</div>
                    <div className="mt-0.5 text-xs font-mono-tabular font-semibold text-[#6B1D2F] dark:text-[#D9B679]">
                      {stat.bookings} · ₹{stat.earnedIncentive.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Schedule & Linked Login Rows */}
                <dl className="divide-y divide-stone-100 dark:divide-[#262321] text-xs">
                  <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3">
                    <dt className="text-stone-500 dark:text-[#A19B95]">Shift &amp; Weekly Off</dt>
                    <dd className="flex flex-wrap items-center gap-2 font-medium text-stone-900 dark:text-[#F5F5F4] tabular-nums">
                      <span>
                        {member.hours} · {member.offDay}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEditModal(member)}
                        className="inline-flex items-center gap-1 text-[#6B1D2F] dark:text-[#D9B679] hover:underline"
                      >
                        <CalendarClock className="h-3 w-3" />
                        <span>Schedule</span>
                      </button>
                    </dd>
                  </div>

                  <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3">
                    <dt className="text-stone-500 dark:text-[#A19B95]">Upcoming Leave</dt>
                    <dd className="text-stone-900 dark:text-[#F5F5F4]">{member.leave}</dd>
                  </div>

                  <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3">
                    <dt className="text-stone-500 dark:text-[#A19B95]">Linked Login</dt>
                    <dd className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (onOpenUser && member.linkedUserId) {
                            onOpenUser(member.linkedUserId);
                          } else {
                            onNavigate('users');
                          }
                        }}
                        className="inline-flex items-center gap-1 font-medium text-stone-900 dark:text-[#F5F5F4] hover:text-[#6B1D2F] dark:hover:text-[#D9B679]"
                        title={`Open user details (${member.linkedUserId})`}
                      >
                        <Link2 className="h-3.5 w-3.5 text-stone-400" />
                        <span>{member.linkedUserName}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setReassignTarget(member)}
                        className="font-medium text-[#6B1D2F] dark:text-[#D9B679] hover:underline"
                      >
                        Change
                      </button>
                    </dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      ) : (
        /* Directory Table View */
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] overflow-hidden">
          <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FAF9F6] dark:bg-[#1D1B1A] border-b border-stone-200 dark:border-[#2B2725] text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-[#A19B95]">
                  <th className="py-3 px-4 sm:px-6 whitespace-nowrap">Staff Member</th>
                  <th className="py-3 px-4 whitespace-nowrap">Specialty</th>
                  <th className="py-3 px-4 whitespace-nowrap">Contact</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 whitespace-nowrap">Schedule</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Base Salary</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Incentive</th>
                  <th className="py-3 px-4 sm:px-6 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-[#262321]">
                {filteredStaff.map((member) => {
                  const stat = staffStats.get(member.id) ?? {
                    status: 'On Duty' as AvailabilityStatus,
                    bookings: 0,
                    revenue: 0,
                    earnedIncentive: 0,
                  };
                  const linkedUser = users.find((u) => u.id === member.linkedUserId);
                  const statusStyle = AVAILABILITY_STYLES[stat.status];

                  return (
                    <tr
                      key={member.id}
                      className="hover:bg-[#FAF9F6] dark:hover:bg-[#1D1B1A] transition-colors"
                    >
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <StaffAvatar name={member.name} src={member.avatarUrl} size="sm" />
                          <div>
                            <div className="font-medium text-stone-900 dark:text-[#F5F5F4]">
                              {member.name}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                onOpenUser && member.linkedUserId
                                  ? onOpenUser(member.linkedUserId)
                                  : onNavigate('users')
                              }
                              className="text-[11px] text-stone-500 hover:text-[#6B1D2F] dark:hover:text-[#D9B679]"
                            >
                              Login: {member.linkedUserName}
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-stone-100 dark:bg-[#23201E] border border-stone-200/80 dark:border-[#342F2D] text-xs font-medium text-stone-700 dark:text-[#D5CEC7]">
                          {member.roleTitle}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono-tabular text-xs text-stone-600 dark:text-[#A19B95]">
                        {member.phone || linkedUser?.email || '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusStyle.badge}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                            aria-hidden="true"
                          />
                          <span>{stat.status}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-stone-600 dark:text-[#A19B95] tabular-nums">
                        {member.hours} · {member.offDay}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono-tabular font-medium text-stone-900 dark:text-[#F5F5F4]">
                        ₹{member.baseSalary.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono-tabular text-xs text-stone-600 dark:text-[#A19B95]">
                        {member.serviceIncentivePct}% / {member.productIncentivePct}%
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(member)}
                            className="px-2.5 py-1 rounded-md text-xs font-medium border border-stone-200 dark:border-[#342F2D] hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setReassignTarget(member)}
                            className="px-2.5 py-1 rounded-md text-xs font-medium border border-stone-200 dark:border-[#342F2D] hover:bg-stone-50"
                          >
                            Schedule / Login
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Staff Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-[95vw] sm:w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#2C2826] shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-stone-200 dark:border-[#262321] flex items-center justify-between shrink-0">
              <h2 className="text-lg font-display font-semibold text-stone-900 dark:text-[#F5F5F4]">
                {editingStaff ? `Edit ${editingStaff.name}` : 'Add staff member'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Full name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Job title / specialization
                  </label>
                  <input
                    type="text"
                    list="salon-job-titles"
                    value={formRoleTitle}
                    onChange={(e) => setFormRoleTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                  />
                  <datalist id="salon-job-titles">
                    {jobTitles.map((title) => (
                      <option key={title} value={title} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Phone (optional)
                  </label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="98765 43210"
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Linked user login
                  </label>
                  <select
                    value={formLinkedUserId}
                    onChange={(e) => setFormLinkedUserId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Working hours
                  </label>
                  <input
                    type="text"
                    value={formHours}
                    onChange={(e) => setFormHours(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Weekly off
                  </label>
                  <input
                    type="text"
                    value={formOffDay}
                    onChange={(e) => setFormOffDay(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Base salary (₹/mo)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formSalary}
                    onChange={(e) => setFormSalary(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Services %
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={formSvcPct}
                    onChange={(e) => setFormSvcPct(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Products %
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={formProdPct}
                    onChange={(e) => setFormProdPct(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                  Upcoming leave
                </label>
                <input
                  type="text"
                  value={formLeave}
                  onChange={(e) => setFormLeave(e.target.value)}
                  placeholder="— or e.g. 15 Dec"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                />
              </div>
            </div>

            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-t border-stone-200 dark:border-[#262321] bg-[#FAF9F6] dark:bg-[#1D1B1A] flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white"
              >
                {editingStaff ? 'Save changes' : 'Add staff'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reassign Login Modal */}
      {reassignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-[95vw] sm:w-full max-w-sm max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#2C2826] p-4 sm:p-6 space-y-4">
            <h2 className="text-base font-display font-semibold">
              Change linked login · {reassignTarget.name}
            </h2>
            <p className="text-xs text-stone-500 dark:text-[#A19B95]">
              Select which user account maps to this staff profile.
            </p>
            <div className="space-y-1.5">
              {users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    onUpdateStaff(reassignTarget.id, {
                      linkedUserId: u.id,
                      linkedUserName: u.name,
                    });
                    setReassignTarget(null);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors ${
                    reassignTarget.linkedUserId === u.id
                      ? 'border-[#6B1D2F] bg-[#F3ECEE] dark:bg-[#2E1A20] font-medium'
                      : 'border-stone-200 dark:border-[#2B2725] hover:bg-[#FAF9F6] dark:hover:bg-[#1D1B1A]'
                  }`}
                >
                  <div>{u.name}</div>
                  <div className="text-[11px] text-stone-500">
                    {u.email} · {u.role}
                  </div>
                </button>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setReassignTarget(null)}
                className="px-3.5 py-2 min-h-[42px] sm:min-h-0 text-xs rounded-lg border border-stone-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-[95vw] sm:w-full max-w-sm max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#2C2826] p-4 sm:p-6 space-y-4">
            <h2 className="text-base font-display font-semibold">Remove {deleteTarget.name}?</h2>
            <p className="text-xs text-stone-500 dark:text-[#A19B95]">
              Their linked user account will remain active in Users, but this staff profile will be removed from booking schedules.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-2 min-h-[42px] sm:min-h-0 text-xs rounded-lg border border-stone-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteStaff(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-3.5 py-2 min-h-[42px] sm:min-h-0 text-xs font-medium rounded-lg bg-red-600 text-white"
              >
                Remove staff
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
