import { useEffect, useMemo, useState } from 'react';
import {
  CalendarPlus,
  Crown,
  Info,
  MoreHorizontal,
  Plus,
  Receipt,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  Appointment,
  BillRecord,
  Client,
  ClientGender,
  WhatsAppConsent,
} from '../types';
import { AppointmentStatusBadge, BillStatusBadge, WhatsAppConsentText } from '../components/StatusBadge';

interface CustomersPageProps {
  clients: Client[];
  appointments?: Appointment[];
  bills?: BillRecord[];
  genderOptions: string[];
  onAddClient: (client: Omit<Client, 'id' | 'addedDate'>) => void;
  onUpdateClient: (id: string, patch: Partial<Client>) => void;
  onDeleteClient: (id: string) => void;
  onImportClients: (rows: Omit<Client, 'id' | 'addedDate'>[]) => number;
  onBookAgain?: (client: Client, preferredStylist?: string) => void;
  externalOpenAdd?: boolean;
  onConsumeExternalAdd?: () => void;
  initialSearch?: { query: string; ts: number } | null;
}

interface ClientStats {
  totalVisits: number;
  totalSpend: number;
  lastVisitDisplay: string;
  preferredStylist: string;
  history: {
    id: string;
    kind: 'bill' | 'appointment';
    dateLabel: string;
    code: string;
    title: string;
    stylist?: string;
    amount: number;
    billStatus?: BillRecord['status'];
    aptStatus?: Appointment['status'];
  }[];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function CustomersPage({
  clients,
  appointments = [],
  bills = [],
  genderOptions,
  onAddClient,
  onUpdateClient,
  onDeleteClient,
  onImportClients,
  onBookAgain,
  externalOpenAdd,
  onConsumeExternalAdd,
  initialSearch,
}: CustomersPageProps) {
  const [quickSearch, setQuickSearch] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const [mobileFilter, setMobileFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState<'All' | ClientGender | 'Unspecified'>('All');
  const [consentFilter, setConsentFilter] = useState<'All' | WhatsAppConsent>('All');
  const [segmentFilter, setSegmentFilter] = useState<'all' | 'vip' | 'new'>('all');
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);

  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [drawerNotes, setDrawerNotes] = useState('');
  const [notesSavedPing, setNotesSavedPing] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  // Add / Edit Form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formGender, setFormGender] = useState<ClientGender>('');
  const [formBirthday, setFormBirthday] = useState('');
  const [formWhatsApp, setFormWhatsApp] = useState<WhatsAppConsent>('Not agreed');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');

  // CSV Import State
  const [csvText, setCsvText] = useState(
    'Name,Mobile,Gender,Birthday,WhatsApp\nDiya Kapoor,98201 11223,Female,14 Dec,Agreed'
  );
  const [importFeedback, setImportFeedback] = useState('');

  useEffect(() => {
    if (selectedClient) {
      setDrawerNotes(selectedClient.notes || '');
      setNotesSavedPing(false);
    }
  }, [selectedClient]);

  useEffect(() => {
    if (initialSearch?.query) {
      setQuickSearch(initialSearch.query);
      setNameFilter('');
      setMobileFilter('');
      setGenderFilter('All');
      setConsentFilter('All');
      setSegmentFilter('all');
      setPage(1);
    }
  }, [initialSearch]);

  useEffect(() => {
    if (externalOpenAdd) {
      setEditingId(null);
      setFormName('');
      setFormMobile('');
      setFormGender('');
      setFormBirthday('');
      setFormWhatsApp('Not agreed');
      setFormNotes('');
      setFormError('');
      setAddModalOpen(true);
      onConsumeExternalAdd?.();
    }
  }, [externalOpenAdd, onConsumeExternalAdd]);

  // Precompute live client visits, spend, preferred stylist & visit history from bills + appointments
  const clientStatsMap = useMemo(() => {
    const map = new Map<string, ClientStats>();

    clients.forEach((client) => {
      const cleanMobile = client.mobile.replace(/\D/g, '');
      const cleanName = client.name.trim().toLowerCase();

      const matchingBills = bills.filter(
        (b) =>
          (cleanMobile && b.mobile.replace(/\D/g, '') === cleanMobile) ||
          b.clientName.trim().toLowerCase() === cleanName
      );
      const matchingApts = appointments.filter(
        (a) =>
          (cleanMobile && a.phone.replace(/\D/g, '') === cleanMobile) ||
          a.clientName.trim().toLowerCase() === cleanName
      );

      const paidBills = matchingBills.filter((b) => b.status !== 'Refunded');
      const billedAptIds = new Set(
        paidBills.map((b) => b.appointmentId).filter(Boolean) as string[]
      );
      const completedApts = matchingApts.filter(
        (a) => a.status === 'Completed' && !billedAptIds.has(a.id)
      );

      const billSpend = paidBills.reduce((sum, b) => sum + b.total, 0);
      const aptSpend = completedApts.reduce((sum, a) => sum + a.estimatedTotal, 0);
      const totalSpend = Math.round(billSpend + aptSpend);

      const hasPriorLastVisit = Boolean(client.lastVisit && client.lastVisit !== 'No visits yet');
      const totalVisits = Math.max(
        paidBills.length + completedApts.length,
        hasPriorLastVisit ? 1 : 0
      );

      // Preferred stylist from appointments or bill line items
      const stylistCounts = new Map<string, number>();
      matchingApts.forEach((a) => {
        if (a.stylist) stylistCounts.set(a.stylist, (stylistCounts.get(a.stylist) ?? 0) + 1);
      });
      matchingBills.forEach((b) => {
        b.items?.forEach((it) => {
          if (it.staffName) {
            stylistCounts.set(it.staffName, (stylistCounts.get(it.staffName) ?? 0) + 1);
          }
        });
      });
      const preferredStylist =
        Array.from(stylistCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

      const lastVisitDisplay =
        matchingBills[0]?.dateLabel ||
        client.lastVisit ||
        (matchingApts[0]?.whenLabel ? matchingApts[0].whenLabel.split(',').slice(0, 2).join(',') : 'No visits yet');

      const history: ClientStats['history'] = [
        ...matchingBills.map((b) => ({
          id: `hist-b-${b.id}`,
          kind: 'bill' as const,
          dateLabel: b.dateLabel,
          code: b.billNo,
          title:
            b.items && b.items.length > 0
              ? b.items.map((i) => i.name).join(', ')
              : `Salon Settlement (${b.paidBy})`,
          stylist: b.items?.[0]?.staffName,
          amount: b.total,
          billStatus: b.status,
        })),
        ...matchingApts.map((a) => ({
          id: `hist-a-${a.id}`,
          kind: 'appointment' as const,
          dateLabel: a.whenLabel,
          code: a.code,
          title: a.services.join(', '),
          stylist: a.stylist,
          amount: a.estimatedTotal,
          aptStatus: a.status,
        })),
      ];

      map.set(client.id, {
        totalVisits,
        totalSpend,
        lastVisitDisplay,
        preferredStylist,
        history,
      });
    });

    return map;
  }, [clients, bills, appointments]);

  const kpis = useMemo(() => {
    let vipCount = 0;
    let newThisMonthCount = 0;

    clients.forEach((c) => {
      const st = clientStatsMap.get(c.id);
      if (st && (st.totalVisits >= 2 || st.totalSpend >= 3000)) {
        vipCount += 1;
      }
      if (c.addedDate.includes('Dec 2026')) {
        newThisMonthCount += 1;
      }
    });

    return {
      totalClients: clients.length,
      vipClients: vipCount,
      newThisMonth: newThisMonthCount,
    };
  }, [clients, clientStatsMap]);

  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      if (quickSearch.trim()) {
        const q = quickSearch.trim().toLowerCase();
        const qDigits = q.replace(/\s+/g, '');
        const match =
          c.name.toLowerCase().includes(q) ||
          c.mobile.replace(/\s+/g, '').includes(qDigits);
        if (!match) return false;
      }
      if (nameFilter.trim() && !c.name.toLowerCase().includes(nameFilter.trim().toLowerCase())) {
        return false;
      }
      if (
        mobileFilter.trim() &&
        !c.mobile.replace(/\s+/g, '').includes(mobileFilter.trim().replace(/\s+/g, ''))
      ) {
        return false;
      }
      if (genderFilter === 'Unspecified' && c.gender !== '') return false;
      if (genderFilter !== 'All' && genderFilter !== 'Unspecified' && c.gender !== genderFilter) {
        return false;
      }
      if (consentFilter !== 'All' && c.whatsapp !== consentFilter) return false;

      if (segmentFilter === 'vip') {
        const st = clientStatsMap.get(c.id);
        if (!st || (st.totalVisits < 2 && st.totalSpend < 3000)) return false;
      }
      if (segmentFilter === 'new') {
        if (!c.addedDate.includes('Dec 2026')) return false;
      }

      return true;
    });
  }, [
    clients,
    quickSearch,
    nameFilter,
    mobileFilter,
    genderFilter,
    consentFilter,
    segmentFilter,
    clientStatsMap,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredClients.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedRows = filteredClients.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const openNewClientModal = () => {
    setEditingId(null);
    setFormName('');
    setFormMobile('');
    setFormGender('');
    setFormBirthday('');
    setFormWhatsApp('Not agreed');
    setFormNotes('');
    setFormError('');
    setAddModalOpen(true);
  };

  const openEditClientModal = (c: Client) => {
    setEditingId(c.id);
    setFormName(c.name);
    setFormMobile(c.mobile);
    setFormGender(c.gender);
    setFormBirthday(c.birthday);
    setFormWhatsApp(c.whatsapp);
    setFormNotes(c.notes || '');
    setFormError('');
    setAddModalOpen(true);
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedDigits = formMobile.replace(/\D/g, '');
    if (!formName.trim()) {
      setFormError('Client name is required.');
      return;
    }
    if (cleanedDigits.length < 10) {
      setFormError('Enter a valid 10-digit mobile number.');
      return;
    }
    const duplicate = clients.find(
      (c) => c.id !== editingId && c.mobile.replace(/\D/g, '') === cleanedDigits
    );
    if (duplicate) {
      setFormError(`Mobile number already belongs to "${duplicate.name}". Mobile keeps each client unique.`);
      return;
    }

    const formattedMobile =
      cleanedDigits.length === 10
        ? `${cleanedDigits.slice(0, 5)} ${cleanedDigits.slice(5)}`
        : formMobile.trim();

    if (editingId) {
      onUpdateClient(editingId, {
        name: formName.trim(),
        mobile: formattedMobile,
        gender: formGender,
        birthday: formBirthday.trim(),
        whatsapp: formWhatsApp,
        notes: formNotes.trim(),
      });
      if (selectedClient?.id === editingId) {
        setSelectedClient({
          ...selectedClient,
          name: formName.trim(),
          mobile: formattedMobile,
          gender: formGender,
          birthday: formBirthday.trim(),
          whatsapp: formWhatsApp,
          notes: formNotes.trim(),
        });
      }
    } else {
      onAddClient({
        name: formName.trim(),
        mobile: formattedMobile,
        gender: formGender,
        birthday: formBirthday.trim(),
        whatsapp: formWhatsApp,
        notes: formNotes.trim(),
      });
    }

    setAddModalOpen(false);
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed: Omit<Client, 'id' | 'addedDate'>[] = [];
    lines.forEach((line, index) => {
      const cols = line.split(',').map((s) => s.trim());
      if (index === 0 && cols[0]?.toLowerCase() === 'name') return;
      if (!cols[0] || !cols[1]) return;
      const g = cols[2] === 'Female' || cols[2] === 'Male' || cols[2] === 'Other' ? cols[2] : '';
      const wa =
        cols[4] === 'Agreed' || cols[4] === 'No messages' ? cols[4] : 'Not agreed';
      parsed.push({
        name: cols[0],
        mobile: cols[1],
        gender: g,
        birthday: cols[3] || '',
        whatsapp: wa,
      });
    });

    const addedCount = onImportClients(parsed);
    setImportFeedback(`Imported ${addedCount} unique client(s). Duplicate mobile numbers were skipped.`);
  };

  const selectedStats = selectedClient ? clientStatsMap.get(selectedClient.id) : undefined;

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-[#403536] dark:text-[#F4EDEF]">
              Customers
            </h1>
            <span
              title="Every client record is deduplicated by mobile number. Click any row to view visit history, notes, or rebook."
              className="text-[#806E70] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-[#806E70] dark:text-[#C2AEB5]">
            Client profiles, spend history, and WhatsApp consent. Mobile number keeps each client unique.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setImportFeedback('');
              setImportModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32] transition-colors whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import CSV</span>
          </button>

          <button
            type="button"
            onClick={openNewClientModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] transition-colors whitespace-nowrap shadow-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add client</span>
          </button>
        </div>
      </div>

      {/* Top KPI Strip (Summary Pills) + Instant Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-3.5">
        <button
          type="button"
          onClick={() => {
            setSegmentFilter('all');
            setPage(1);
          }}
          className={`text-left p-4 sm:p-5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
            segmentFilter === 'all'
              ? 'bg-white dark:bg-[#2D2429] border-[#9A5C6B] dark:border-[#D49AA8]'
              : 'bg-white dark:bg-[#2D2429] border-[#E8DCD8] dark:border-[#493740] hover:border-[#D9C6C2]'
          }`}
        >
          <div>
            <div className="text-xs font-medium text-[#806E70] dark:text-[#C2AEB5]">Total Clients</div>
            <div className="mt-1 text-2xl font-display font-semibold tabular-nums text-[#403536] dark:text-[#F4EDEF]">
              {kpis.totalClients}
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#F4E9E7] text-[#403536] border border-[#E8DCD8] dark:bg-[#382B32] dark:text-[#F4EDEF] dark:border-[#493740]">
            <Users className="h-3.5 w-3.5" />
            <span>Directory</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSegmentFilter((prev) => (prev === 'vip' ? 'all' : 'vip'));
            setPage(1);
          }}
          className={`text-left p-4 sm:p-5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
            segmentFilter === 'vip'
              ? 'bg-white dark:bg-[#2D2429] border-[#9A5C6B] dark:border-[#D49AA8]'
              : 'bg-white dark:bg-[#2D2429] border-[#E8DCD8] dark:border-[#493740] hover:border-[#D9C6C2]'
          }`}
        >
          <div>
            <div className="text-xs font-medium text-[#806E70] dark:text-[#C2AEB5]">
              VIP / Repeat Clients
            </div>
            <div className="mt-1 text-2xl font-display font-semibold tabular-nums text-[#403536] dark:text-[#F4EDEF]">
              {kpis.vipClients}
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#FCF6EC] text-[#A16B32] border border-[#EAD4B8] dark:bg-[#362A20] dark:text-[#E3B36F] dark:border-[#564331]">
            <Crown className="h-3.5 w-3.5" />
            <span>2+ visits / ₹3k+</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSegmentFilter((prev) => (prev === 'new' ? 'all' : 'new'));
            setPage(1);
          }}
          className={`text-left p-4 sm:p-5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
            segmentFilter === 'new'
              ? 'bg-white dark:bg-[#2D2429] border-[#9A5C6B] dark:border-[#D49AA8]'
              : 'bg-white dark:bg-[#2D2429] border-[#E8DCD8] dark:border-[#493740] hover:border-[#D9C6C2]'
          }`}
        >
          <div>
            <div className="text-xs font-medium text-[#806E70] dark:text-[#C2AEB5]">New This Month</div>
            <div className="mt-1 text-2xl font-display font-semibold tabular-nums text-[#403536] dark:text-[#F4EDEF]">
              {kpis.newThisMonth}
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#EDF4EF] text-[#527B60] border border-[#C6DCCD] dark:bg-[#223228] dark:text-[#91C49D] dark:border-[#36503F]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Dec 2026</span>
          </span>
        </button>
      </div>

      {/* Instant Search & Consent Filter Strip */}
      <div className="portal-card rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
        <div className="relative w-full sm:flex-1 sm:min-w-[240px] sm:max-w-md">
          <Search className="h-4 w-4 text-[#806E70] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={quickSearch}
            onChange={(e) => {
              setQuickSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Instant search by client name or phone number..."
            className="w-full min-h-[40px] sm:min-h-0 pl-9 pr-3 py-2 text-xs rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF] placeholder:text-[#806E70] focus:outline-none focus:border-[#9A5C6B]"
          />
        </div>

        <select
          aria-label="Filter by WhatsApp consent"
          value={consentFilter}
          onChange={(e) => {
            setConsentFilter(e.target.value as 'All' | WhatsAppConsent);
            setPage(1);
          }}
          className="w-full sm:w-auto min-h-[40px] sm:min-h-0 px-3 py-2 text-xs rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF]"
        >
          <option value="All">All WhatsApp statuses</option>
          <option value="Agreed">Agreed</option>
          <option value="Not agreed">Not agreed</option>
          <option value="No messages">No messages</option>
        </select>

        {segmentFilter !== 'all' && (
          <button
            type="button"
            onClick={() => setSegmentFilter('all')}
            className="self-start sm:self-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-[#E8D1D1] text-[#9A5C6B] dark:bg-[#49323C] dark:text-[#D49AA8]"
          >
            <span>Segment: {segmentFilter === 'vip' ? 'VIP / Repeat' : 'New This Month'}</span>
            <X className="h-3 w-3" />
          </button>
        )}

        <span className="text-xs text-[#806E70] dark:text-[#C2AEB5] tabular-nums sm:ml-auto">
          {filteredClients.length} of {clients.length} clients
        </span>
      </div>

      {/* Clients Directory Table */}
      <div className="portal-card rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] overflow-hidden">
        <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F4E9E7] dark:bg-[#382B32] border-b border-[#E8DCD8] dark:border-[#493740] text-[11px] font-semibold uppercase tracking-wider text-[#806E70] dark:text-[#C2AEB5]">
                <th className="py-3 px-3.5 w-12 whitespace-nowrap">Action</th>
                <th className="py-3 px-3 w-12 whitespace-nowrap">Sl.</th>
                <th className="py-3 px-4 whitespace-nowrap">Client</th>
                <th className="py-3 px-4 whitespace-nowrap">Phone</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Visits</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Total Spend</th>
                <th className="py-3 px-4 whitespace-nowrap">Last Visit</th>
                <th className="py-3 px-4 whitespace-nowrap">Preferred Stylist</th>
                <th className="py-3 px-3 whitespace-nowrap">Gender</th>
                <th className="py-3 px-4 whitespace-nowrap">WhatsApp</th>
              </tr>
              {/* Inline Column Filters preserved */}
              <tr className="bg-[#FAF5F3] dark:bg-[#2D2429] border-b border-[#E8DCD8] dark:border-[#493740]">
                <th className="py-1.5 px-3.5" />
                <th className="py-1.5 px-3" />
                <th className="py-1.5 px-4">
                  <input
                    type="text"
                    value={nameFilter}
                    onChange={(e) => {
                      setNameFilter(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Filter name column"
                    placeholder="Name..."
                    className="w-36 px-2 py-1 text-xs font-normal rounded border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
                  />
                </th>
                <th className="py-1.5 px-4">
                  <input
                    type="text"
                    value={mobileFilter}
                    onChange={(e) => {
                      setMobileFilter(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Filter mobile column"
                    placeholder="Phone..."
                    className="w-32 px-2 py-1 text-xs font-normal rounded border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
                  />
                </th>
                <th colSpan={4} />
                <th className="py-1.5 px-3">
                  <select
                    aria-label="Filter gender column"
                    value={genderFilter}
                    onChange={(e) => {
                      setGenderFilter(e.target.value as 'All' | ClientGender | 'Unspecified');
                      setPage(1);
                    }}
                    className="px-2 py-1 text-xs font-normal rounded border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
                  >
                    <option value="All">All</option>
                    {genderOptions.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                    <option value="Unspecified">Unspecified</option>
                  </select>
                </th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DCD8] dark:divide-[#493740]">
              {paginatedRows.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 px-6 text-center">
                    <p className="text-sm font-medium text-[#403536] dark:text-[#F4EDEF]">
                      No customers match your filters
                    </p>
                    <p className="mt-1 text-xs text-[#806E70] dark:text-[#C2AEB5]">
                      Clear your search or add a new client profile.
                    </p>
                    <div className="mt-3 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setQuickSearch('');
                          setNameFilter('');
                          setMobileFilter('');
                          setGenderFilter('All');
                          setConsentFilter('All');
                          setSegmentFilter('all');
                          setPage(1);
                        }}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#382B32] text-[#403536] dark:text-[#F4EDEF]"
                      >
                        Reset filters
                      </button>
                      <button
                        type="button"
                        onClick={openNewClientModal}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
                      >
                        + Add client
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedRows.map((client, idx) => {
                  const st = clientStatsMap.get(client.id);
                  const isVip = st && (st.totalVisits >= 2 || st.totalSpend >= 3000);

                  return (
                    <tr
                      key={client.id}
                      onClick={() => setSelectedClient(client)}
                      className="cursor-pointer hover:bg-[#F4E9E7] dark:hover:bg-[#382B32] transition-colors"
                    >
                      <td
                        className="py-3.5 px-3.5"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedClient(client);
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedClient(client)}
                          className="p-1.5 rounded-md text-[#806E70] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32]"
                          aria-label={`Manage ${client.name}`}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </td>
                      <td className="py-3.5 px-3 font-mono-tabular text-xs text-[#806E70]">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <span className="h-8 w-8 rounded-full bg-[#E8D1D1] text-[#9A5C6B] dark:bg-[#49323C] dark:text-[#D49AA8] text-xs font-display font-semibold flex items-center justify-center shrink-0">
                            {getInitials(client.name)}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5 font-medium text-[#403536] dark:text-[#F4EDEF]">
                              <span>{client.name}</span>
                              {isVip && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[#FCF6EC] text-[#A16B32] border border-[#EAD4B8] dark:bg-[#362A20] dark:text-[#E3B36F] dark:border-[#564331]">
                                  VIP
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#806E70]">
                              Added {client.addedDate}
                              {client.birthday ? ` · B'day ${client.birthday}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#403536] dark:text-[#F4EDEF] whitespace-nowrap">
                        {client.mobile}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono-tabular text-xs font-medium text-[#403536] dark:text-[#F4EDEF]">
                        {st?.totalVisits ?? 0}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-xs font-semibold text-[#403536] dark:text-[#F4EDEF] whitespace-nowrap">
                        ₹{(st?.totalSpend ?? 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#806E70] dark:text-[#C2AEB5] whitespace-nowrap tabular-nums">
                        {st?.lastVisitDisplay || 'No visits yet'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#403536] dark:text-[#F4EDEF] whitespace-nowrap">
                        {st?.preferredStylist || '—'}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#806E70] dark:text-[#C2AEB5] whitespace-nowrap">
                        {client.gender || '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <WhatsAppConsentText consent={client.whatsapp} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] flex flex-wrap items-center justify-between gap-3 text-xs text-[#806E70] dark:text-[#C2AEB5]">
          <div className="tabular-nums">
            {filteredClients.length === 0
              ? 'Showing 0 of 0'
              : `Showing ${(currentPage - 1) * pageSize + 1}–${Math.min(
                  currentPage * pageSize,
                  filteredClients.length
                )} of ${filteredClients.length}`}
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

      {/* Slide-Over Client Detail Drawer */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#211B1E]/55">
          <div className="w-[95vw] sm:w-full max-w-md bg-white dark:bg-[#2D2429] h-full border-l border-[#E8DCD8] dark:border-[#493740] flex flex-col shadow-2xl">
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#E8DCD8] dark:border-[#493740] flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <span className="h-10 w-10 rounded-full bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] text-sm font-display font-semibold flex items-center justify-center shrink-0">
                  {getInitials(selectedClient.name)}
                </span>
                <div className="min-w-0">
                  <h2 className="text-lg font-display font-semibold text-[#403536] dark:text-[#F4EDEF] truncate">
                    {selectedClient.name}
                  </h2>
                  <div className="text-xs font-mono-tabular text-[#806E70] dark:text-[#C2AEB5]">
                    {selectedClient.mobile}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClient(null)}
                className="p-2 rounded-lg text-[#806E70] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32] shrink-0"
                aria-label="Close drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 p-4 sm:p-6 space-y-5 text-sm overflow-y-auto">
              {/* Summary Metrics */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740]">
                  <div className="text-[11px] text-[#806E70]">Visits</div>
                  <div className="mt-0.5 text-base font-display font-semibold font-mono-tabular text-[#403536] dark:text-[#F4EDEF]">
                    {selectedStats?.totalVisits ?? 0}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740]">
                  <div className="text-[11px] text-[#806E70]">Total Spend</div>
                  <div className="mt-0.5 text-base font-display font-semibold font-mono-tabular text-[#403536] dark:text-[#F4EDEF]">
                    ₹{(selectedStats?.totalSpend ?? 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740]">
                  <div className="text-[11px] text-[#806E70]">Stylist</div>
                  <div className="mt-0.5 text-xs font-medium text-[#403536] dark:text-[#F4EDEF] truncate">
                    {selectedStats?.preferredStylist || '—'}
                  </div>
                </div>
              </div>

              {/* Profile Attributes */}
              <div className="rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#806E70] dark:text-[#C2AEB5]">Gender</span>
                  <span>{selectedClient.gender || 'Unspecified'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#806E70] dark:text-[#C2AEB5]">Birthday</span>
                  <span>{selectedClient.birthday || 'Not recorded'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#806E70] dark:text-[#C2AEB5]">Added on</span>
                  <span className="font-mono-tabular">{selectedClient.addedDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#806E70] dark:text-[#C2AEB5]">Last visit</span>
                  <span className="tabular-nums">
                    {selectedStats?.lastVisitDisplay || 'No visits yet'}
                  </span>
                </div>
              </div>

              {/* WhatsApp Consent Toggle */}
              <div>
                <label className="block text-xs font-semibold text-[#806E70] dark:text-[#C2AEB5] mb-2">
                  WhatsApp consent preference
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Agreed', 'Not agreed', 'No messages'] as WhatsAppConsent[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        onUpdateClient(selectedClient.id, { whatsapp: opt });
                        setSelectedClient({ ...selectedClient, whatsapp: opt });
                      }}
                      className={`px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                        selectedClient.whatsapp === opt
                          ? 'bg-[#9A5C6B] text-white border-[#9A5C6B] dark:bg-[#D49AA8] dark:text-[#211B1E] dark:border-[#D49AA8]'
                          : 'bg-white dark:bg-[#382B32] border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Editable Client Notes */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="client-drawer-notes"
                    className="text-xs font-semibold text-[#806E70] dark:text-[#C2AEB5]"
                  >
                    Client Notes &amp; Preferences
                  </label>
                  {notesSavedPing && (
                    <span className="text-[11px] font-medium text-[#527B60] dark:text-[#91C49D]">
                      Saved
                    </span>
                  )}
                </div>
                <textarea
                  id="client-drawer-notes"
                  rows={2}
                  value={drawerNotes}
                  onChange={(e) => {
                    setDrawerNotes(e.target.value);
                    setNotesSavedPing(false);
                  }}
                  placeholder="Hair colour formula, allergies, tea preference..."
                  className="w-full p-2.5 text-xs rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
                <div className="mt-1.5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateClient(selectedClient.id, { notes: drawerNotes.trim() });
                      setSelectedClient({ ...selectedClient, notes: drawerNotes.trim() });
                      setNotesSavedPing(true);
                    }}
                    className="px-3 py-1 rounded-md text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#382B32] hover:bg-[#F4E9E7]"
                  >
                    Save notes
                  </button>
                </div>
              </div>

              {/* Visit History */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold text-[#806E70] dark:text-[#C2AEB5]">
                    Visit History ({selectedStats?.history.length ?? 0})
                  </h3>
                </div>
                {!selectedStats || selectedStats.history.length === 0 ? (
                  <div className="p-4 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] text-xs text-[#806E70] text-center">
                    No billed visits or appointments recorded yet.
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {selectedStats.history.map((item) => (
                      <li
                        key={item.id}
                        className="p-3 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tabular font-medium text-[#9A5C6B] dark:text-[#D49AA8] inline-flex items-center gap-1">
                            {item.kind === 'bill' && <Receipt className="h-3 w-3" />}
                            {item.code}
                          </span>
                          {item.billStatus && <BillStatusBadge status={item.billStatus} />}
                          {item.aptStatus && <AppointmentStatusBadge status={item.aptStatus} />}
                        </div>
                        <div className="font-medium text-[#403536] dark:text-[#F4EDEF]">
                          {item.title}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#806E70]">
                          <span>
                            {item.dateLabel}
                            {item.stylist ? ` · ${item.stylist}` : ''}
                          </span>
                          <span className="font-mono-tabular font-semibold text-[#403536] dark:text-[#F4EDEF]">
                            ₹{item.amount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  onDeleteClient(selectedClient.id);
                  setSelectedClient(null);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium text-[#A64F59] bg-[#FBF1F2] dark:bg-[#3B2329] border border-[#E8C5C9] dark:border-[#5E3841]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditClientModal(selectedClient)}
                  className="px-3.5 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] text-[#403536] dark:text-[#F4EDEF]"
                >
                  Edit
                </button>
                {onBookAgain && (
                  <button
                    type="button"
                    onClick={() => {
                      const pref =
                        selectedStats?.preferredStylist && selectedStats.preferredStylist !== '—'
                          ? selectedStats.preferredStylist
                          : undefined;
                      onBookAgain(selectedClient, pref);
                      setSelectedClient(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-semibold bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    <span>+ Book Again</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Client Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211B1E]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveClient}
            className="w-[95vw] sm:w-full max-w-md max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#E8DCD8] dark:border-[#493740] flex items-center justify-between">
              <h2 className="text-lg font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
                {editingId ? 'Edit client' : 'Add client'}
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-2 sm:p-1.5 rounded-lg text-[#806E70] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-sm">
              {formError && (
                <div className="p-3 rounded-lg bg-[#FBF1F2] dark:bg-[#3B2329] border border-[#E8C5C9] text-xs text-[#A64F59] dark:text-[#E59AA2]">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                  Full name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                  Mobile number (unique identifier) *
                </label>
                <input
                  type="tel"
                  required
                  value={formMobile}
                  onChange={(e) => setFormMobile(e.target.value)}
                  placeholder="90000 00000"
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                    Gender
                  </label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value as ClientGender)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                  >
                    <option value="">Unspecified</option>
                    {genderOptions.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                    Birthday (e.g. 18 Nov)
                  </label>
                  <input
                    type="text"
                    value={formBirthday}
                    onChange={(e) => setFormBirthday(e.target.value)}
                    placeholder="DD MMM"
                    className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                  WhatsApp consent
                </label>
                <select
                  value={formWhatsApp}
                  onChange={(e) => setFormWhatsApp(e.target.value as WhatsAppConsent)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                >
                  <option value="Not agreed">Not agreed</option>
                  <option value="Agreed">Agreed</option>
                  <option value="No messages">No messages</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Optional hair/skin preferences or allergies"
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
              </div>
            </div>

            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-t border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-semibold bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                {editingId ? 'Save changes' : 'Add client'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Import CSV Modal */}
      {importModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211B1E]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleImportSubmit}
            className="w-[95vw] sm:w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#E8DCD8] dark:border-[#493740] flex items-center justify-between">
              <h2 className="text-lg font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
                Import clients from CSV
              </h2>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="p-2 sm:p-1.5 rounded-lg text-[#806E70] hover:bg-[#F4E9E7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-3 text-xs">
              <p className="text-[#806E70] dark:text-[#C2AEB5]">
                Paste CSV lines with columns: <code className="font-mono-tabular">Name,Mobile,Gender,Birthday,WhatsApp</code>. Duplicate mobile numbers are automatically skipped.
              </p>
              <textarea
                rows={5}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full p-3 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
              />
              {importFeedback && (
                <div className="p-2.5 rounded-lg bg-[#EDF4EF] dark:bg-[#223228] text-[#527B60] dark:text-[#91C49D]">
                  {importFeedback}
                </div>
              )}
            </div>

            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-t border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-semibold bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                Run CSV import
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
