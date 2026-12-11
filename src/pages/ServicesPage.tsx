import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Columns3,
  Info,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { SalonService, StaffMember } from '../types';
import { NewServiceMarker, WebsiteVisibilityState } from '../components/StatusBadge';

interface ServicesPageProps {
  services: SalonService[];
  categories: string[];
  staff: StaffMember[];
  onAddService: (
    srv: Omit<SalonService, 'id' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>
  ) => void;
  onUpdateService: (id: string, patch: Partial<SalonService>) => void;
  onDeleteService: (id: string) => void;
  onAddCategory: (category: string) => void;
  onDeleteCategory: (category: string) => void;
  initialSearch?: { query: string; ts: number } | null;
}

const CATEGORY_BADGE_MAP: Record<string, string> = {
  Hair: 'bg-[#FCF6EC] text-[#A16B32] border-[#EAD4B8] dark:bg-[#362A20] dark:text-[#E3B36F] dark:border-[#564331]',
  Skin: 'bg-[#EDF4EF] text-[#527B60] border-[#C6DCCD] dark:bg-[#223228] dark:text-[#91C49D] dark:border-[#36503F]',
  Bridal: 'bg-[#FBF1F2] text-[#A64F59] border-[#E8C5C9] dark:bg-[#49323C] dark:text-[#E59AA2] dark:border-[#5E3841]',
  Nails: 'bg-[#F4E9E7] text-[#854C5B] border-[#C99A9B]/45 dark:bg-[#49323C] dark:text-[#D49AA8] dark:border-[#5E4350]',
  Spa: 'bg-[#EFF5F8] text-[#54758C] border-[#C8DAE6] dark:bg-[#212E37] dark:text-[#94BBD4] dark:border-[#354A59]',
};

export function ServicesPage({
  services,
  categories,
  staff,
  onAddService,
  onUpdateService,
  onDeleteService,
  onAddCategory,
  onDeleteCategory,
  initialSearch,
}: ServicesPageProps) {
  const [serviceFilter, setServiceFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priceFilter, setPriceFilter] = useState('');
  const [durationFilter, setDurationFilter] = useState('');
  const [showAuditCols, setShowAuditCols] = useState(false);
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);

  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<SalonService | null>(null);

  const defaultStaffFirst = staff[0] ? [staff[0].name.split(' ')[0]] : [];

  // Form State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState(categories[0] || 'Hair');
  const [formPrice, setFormPrice] = useState('1000');
  const [formDuration, setFormDuration] = useState('45');
  const [formDoneBy, setFormDoneBy] = useState<string[]>(defaultStaffFirst);
  const [formIncentive, setFormIncentive] = useState('Staff %');
  const [formOnWebsite, setFormOnWebsite] = useState(true);
  const [formIsNew, setFormIsNew] = useState(false);

  useEffect(() => {
    if (initialSearch?.query) {
      setServiceFilter(initialSearch.query);
      setCategoryFilter('All');
      setPriceFilter('');
      setDurationFilter('');
      setPage(1);
    }
  }, [initialSearch]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: services.length };
    categories.forEach((cat) => {
      map[cat] = services.filter((s) => s.category === cat).length;
    });
    return map;
  }, [services, categories]);

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      if (serviceFilter.trim()) {
        const q = serviceFilter.trim().toLowerCase();
        const match =
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.doneBy.some((d) => d.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (categoryFilter !== 'All' && s.category !== categoryFilter) return false;
      if (priceFilter.trim() && !String(s.price).includes(priceFilter.trim())) return false;
      if (durationFilter.trim() && !String(s.durationMin).includes(durationFilter.trim())) {
        return false;
      }
      return true;
    });
  }, [services, serviceFilter, categoryFilter, priceFilter, durationFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredServices.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedRows = filteredServices.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const openAddModal = () => {
    setEditingService(null);
    setFormName('');
    setFormCategory(categoryFilter !== 'All' ? categoryFilter : categories[0] || 'Hair');
    setFormPrice('1200');
    setFormDuration('60');
    setFormDoneBy(staff[0] ? [staff[0].name.split(' ')[0]] : []);
    setFormIncentive('Staff %');
    setFormOnWebsite(true);
    setFormIsNew(true);
    setModalOpen(true);
  };

  const openEditModal = (srv: SalonService) => {
    setEditingService(srv);
    setFormName(srv.name);
    setFormCategory(srv.category);
    setFormPrice(String(srv.price));
    setFormDuration(String(srv.durationMin));
    setFormDoneBy(srv.doneBy);
    setFormIncentive(srv.incentive);
    setFormOnWebsite(srv.onWebsite);
    setFormIsNew(Boolean(srv.isNew));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const payload = {
      name: formName.trim(),
      category: formCategory,
      price: Math.max(0, Number(formPrice) || 0),
      durationMin: Math.max(5, Number(formDuration) || 30),
      doneBy: formDoneBy.length > 0 ? formDoneBy : defaultStaffFirst,
      incentive: formIncentive.trim() || 'Staff %',
      onWebsite: formOnWebsite,
      isNew: formIsNew,
    };

    if (editingService) {
      onUpdateService(editingService.id, payload);
    } else {
      onAddService(payload);
    }
    setModalOpen(false);
  };

  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryInput.trim()) return;
    onAddCategory(newCategoryInput.trim());
    setNewCategoryInput('');
  };

  const activeWebsiteCount = useMemo(
    () => services.filter((s) => s.onWebsite).length,
    [services]
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-[#403536] dark:text-[#F4EDEF]">
              Services
            </h1>
            <span
              title="Services toggled Active publish immediately to the public booking website."
              className="text-[#806E70] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-[#806E70] dark:text-[#C2AEB5] tabular-nums">
            {services.length} services across {categories.length} categories · {activeWebsiteCount} active on booking website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowAuditCols((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] text-[#806E70] dark:text-[#C2AEB5] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32] transition-colors whitespace-nowrap"
          >
            <Columns3 className="h-3.5 w-3.5" />
            <span>{showAuditCols ? 'Hide audit columns' : 'Show audit columns'}</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] transition-colors whitespace-nowrap shadow-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Service</span>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs + Search & Optional Numeric Filters */}
      <div className="portal-card rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter services by category"
            className="flex items-center gap-1 p-1 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] overflow-x-auto max-w-full sm:flex-wrap"
          >
            {['All', ...categories].map((cat) => {
              const active = categoryFilter === cat;
              const count = categoryCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategoryFilter(cat);
                    setPage(1);
                  }}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-[#2D2429] text-[#403536] dark:text-[#F4EDEF] shadow-xs'
                      : 'text-[#806E70] hover:text-[#403536] dark:text-[#C2AEB5] dark:hover:text-[#F4EDEF]'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="font-mono-tabular text-[11px] text-[#806E70] dark:text-[#C2AEB5]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Instant Search + Price/Duration Quick Filters */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            <div className="relative col-span-2 sm:col-span-1 w-full sm:w-64">
              <Search className="h-3.5 w-3.5 text-[#806E70] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={serviceFilter}
                onChange={(e) => {
                  setServiceFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Search service or stylist..."
                aria-label="Filter by service name"
                className="w-full pl-8 pr-3 py-1.5 min-h-[40px] sm:min-h-0 text-xs rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] text-[#403536] dark:text-[#F4EDEF] placeholder:text-[#806E70] focus:outline-none focus:border-[#9A5C6B] dark:focus:border-[#D49AA8]"
              />
            </div>
            <input
              type="text"
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              placeholder="Price ₹..."
              aria-label="Filter by price"
              className="w-full sm:w-24 px-2.5 py-1.5 min-h-[40px] sm:min-h-0 text-xs rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
            />
            <input
              type="text"
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value)}
              placeholder="Mins..."
              aria-label="Filter by duration"
              className="w-full sm:w-20 px-2.5 py-1.5 min-h-[40px] sm:min-h-0 text-xs rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
            />
          </div>
        </div>
      </div>

      {/* Services Table */}
      <div className="portal-card rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] overflow-hidden">
        {filteredServices.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-[#403536] dark:text-[#F4EDEF]">
              No services match the current filters
            </p>
            <p className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
              Clear your search or add a new service to this category.
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setServiceFilter('');
                  setCategoryFilter('All');
                  setPriceFilter('');
                  setDurationFilter('');
                }}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#382B32] text-[#403536] dark:text-[#F4EDEF]"
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={openAddModal}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                + Add Service
              </button>
            </div>
          </div>
        ) : (
          <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F4E9E7] dark:bg-[#382B32] border-b border-[#E8DCD8] dark:border-[#493740] text-[11px] font-semibold uppercase tracking-wider text-[#806E70] dark:text-[#C2AEB5]">
                  <th className="py-3 px-4 sm:px-6 whitespace-nowrap">Service Name</th>
                  <th className="py-3 px-4 whitespace-nowrap">Category</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Duration</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Price</th>
                  <th className="py-3 px-4 whitespace-nowrap">Done By</th>
                  <th className="py-3 px-4 whitespace-nowrap">Incentive</th>
                  <th className="py-3 px-4 whitespace-nowrap">Active / Website</th>
                  {showAuditCols && (
                    <>
                      <th className="py-3 px-4 whitespace-nowrap">Created at</th>
                      <th className="py-3 px-4 whitespace-nowrap">Created by</th>
                      <th className="py-3 px-4 whitespace-nowrap">Updated at</th>
                      <th className="py-3 px-4 whitespace-nowrap">Updated by</th>
                    </>
                  )}
                  <th className="py-3 px-4 sm:px-6 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DCD8] dark:divide-[#493740]">
                {paginatedRows.map((srv) => {
                  const catBadge =
                    CATEGORY_BADGE_MAP[srv.category] ||
                    'bg-[#F4E9E7] text-[#403536] border-[#E8DCD8] dark:bg-[#382B32] dark:text-[#F4EDEF] dark:border-[#493740]';
                  return (
                    <tr
                      key={srv.id}
                      className="hover:bg-[#F4E9E7] dark:hover:bg-[#382B32] transition-colors"
                    >
                      <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(srv)}
                            className="font-medium text-[#403536] dark:text-[#F4EDEF] hover:text-[#9A5C6B] dark:hover:text-[#D49AA8] text-left"
                          >
                            {srv.name}
                          </button>
                          {srv.isNew && <NewServiceMarker />}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border ${catBadge}`}
                        >
                          {srv.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono-tabular text-xs text-[#806E70] dark:text-[#C2AEB5]">
                        <span className="inline-flex items-center gap-1 justify-end">
                          <Clock className="h-3 w-3 text-[#806E70]" />
                          <span>{srv.durationMin} mins</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono-tabular font-semibold text-[#403536] dark:text-[#F4EDEF]">
                        ₹{srv.price.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#806E70] dark:text-[#F4EDEF] whitespace-nowrap">
                        {srv.doneBy.join(', ')}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#806E70] dark:text-[#C2AEB5] whitespace-nowrap">
                        {srv.incentive}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2.5">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={srv.onWebsite}
                            aria-label={`Toggle ${srv.name} website availability`}
                            onClick={() => onUpdateService(srv.id, { onWebsite: !srv.onWebsite })}
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A5C6B] ${
                              srv.onWebsite
                                ? 'bg-[#9A5C6B] dark:bg-[#D49AA8]'
                                : 'bg-[#D9C6C2] dark:bg-[#493740]'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-150 ${
                                srv.onWebsite ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                          <WebsiteVisibilityState visible={srv.onWebsite} />
                        </div>
                      </td>
                      {showAuditCols && (
                        <>
                          <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#806E70] whitespace-nowrap">
                            {srv.createdAt}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#806E70] whitespace-nowrap">{srv.createdBy}</td>
                          <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#806E70] whitespace-nowrap">
                            {srv.updatedAt}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#806E70] whitespace-nowrap">{srv.updatedBy}</td>
                        </>
                      )}
                      <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditModal(srv)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#382B32] text-[#403536] dark:text-[#F4EDEF] hover:border-[#9A5C6B] hover:text-[#9A5C6B] dark:hover:border-[#D49AA8] dark:hover:text-[#D49AA8] transition-colors"
                          aria-label={`Edit ${srv.name}`}
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="px-4 sm:px-6 py-3 border-t border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] flex flex-wrap items-center justify-between gap-3 text-xs text-[#806E70] dark:text-[#C2AEB5]">
          <div className="tabular-nums">
            Showing {filteredServices.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, filteredServices.length)} of {filteredServices.length}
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
                className="px-2 py-1 rounded border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </label>
            <span className="tabular-nums">
              Page {currentPage} of {totalPages}
            </span>
          </div>
        </div>
      </div>

      {/* Categories Management Section (preserved) */}
      <section className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
              Categories
            </h2>
            <p className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
              Service groups used in Appointment filters and website navigation.
            </p>
          </div>

          <form onSubmit={handleAddCategorySubmit} className="flex flex-col sm:flex-row sm:items-center gap-2">
            <input
              type="text"
              value={newCategoryInput}
              onChange={(e) => setNewCategoryInput(e.target.value)}
              placeholder="New category name"
              className="w-full sm:w-auto px-3 py-1.5 min-h-[40px] sm:min-h-0 text-xs rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-3.5 py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] whitespace-nowrap"
            >
              Add
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {categories.map((cat) => {
            const count = services.filter((s) => s.category === cat).length;
            return (
              <div
                key={cat}
                className="px-3.5 py-2.5 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-medium text-[#403536] dark:text-[#F4EDEF]">
                    {cat}
                  </div>
                  <div className="text-[11px] text-[#806E70] dark:text-[#C2AEB5] tabular-nums">
                    {count} {count === 1 ? 'service' : 'services'}
                  </div>
                </div>
                {count === 0 && (
                  <button
                    type="button"
                    onClick={() => onDeleteCategory(cat)}
                    className="p-1 text-[#806E70] hover:text-[#A64F59] dark:hover:text-[#E59AA2]"
                    title="Delete unused category"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Clean Two-Column Add / Edit Service Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211B1E]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-[95vw] sm:w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#E8DCD8] dark:border-[#493740] flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-lg font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
                  {editingService ? `Edit ${editingService.name}` : 'Add Service'}
                </h2>
                <p className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                  Configure pricing, duration, assigned specialists, and website visibility.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#806E70] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              {/* Left Column: Service Details & Pricing */}
              <div className="space-y-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#806E70]">
                  Service Details
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                    Service name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Keratin Smooth Therapy"
                    className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                      Duration (mins)
                    </label>
                    <input
                      type="number"
                      min={5}
                      step={5}
                      value={formDuration}
                      onChange={(e) => setFormDuration(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column: Specialists, Incentives & Visibility */}
              <div className="space-y-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#806E70]">
                  Team &amp; Visibility
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1.5">
                    Done by
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {staff.map((st) => {
                      const first = st.name.split(' ')[0];
                      const checked = formDoneBy.includes(first);
                      return (
                        <label
                          key={st.id}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                            checked
                              ? 'border-[#9A5C6B] bg-[#E8D1D1] text-[#9A5C6B] dark:border-[#D49AA8] dark:bg-[#49323C] dark:text-[#D49AA8]'
                              : 'border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] text-[#403536] dark:text-[#F4EDEF]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormDoneBy((prev) => [...prev, first]);
                              } else {
                                setFormDoneBy((prev) => prev.filter((item) => item !== first));
                              }
                            }}
                          />
                          <span>{first}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                    Incentive rule
                  </label>
                  <input
                    type="text"
                    value={formIncentive}
                    onChange={(e) => setFormIncentive(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                  />
                </div>

                <div className="pt-1 space-y-2.5">
                  <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer text-[#403536] dark:text-[#F4EDEF]">
                    <input
                      type="checkbox"
                      checked={formOnWebsite}
                      onChange={(e) => setFormOnWebsite(e.target.checked)}
                    />
                    <span>Active &amp; visible on booking website</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer text-[#403536] dark:text-[#F4EDEF]">
                    <input
                      type="checkbox"
                      checked={formIsNew}
                      onChange={(e) => setFormIsNew(e.target.checked)}
                    />
                    <span>Highlight as &ldquo;New&rdquo;</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-t border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] flex flex-wrap items-center justify-between gap-2 shrink-0">
              {editingService ? (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteService(editingService.id);
                    setModalOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium text-[#A64F59] dark:text-[#E59AA2] bg-[#FBF1F2] dark:bg-[#3B2329] border border-[#E8C5C9] dark:border-[#5E3841] hover:bg-[#F5DFE2] dark:hover:bg-[#4D2E36]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              ) : (
                <div />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
                >
                  {editingService ? 'Save changes' : 'Create service'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
