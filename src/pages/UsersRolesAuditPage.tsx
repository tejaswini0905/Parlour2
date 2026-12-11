import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  Info,
  Lock,
  MoreHorizontal,
  Plus,
  Shield,
  ShieldCheck,
  UserPlus,
  UserSquare2,
  Users as UsersIcon,
  X,
} from 'lucide-react';
import { AuditLogEntry, RoleDefinition, RouteId, StaffMember, UserAccount } from '../types';

function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getRoleBadgeStyle(roleName: string): { label: string; classes: string; dot: string } {
  const lower = roleName.toLowerCase();
  if (lower.includes('admin')) {
    return {
      label: 'Admin',
      classes:
        'bg-[#6B1D2F]/10 text-[#6B1D2F] border-[#6B1D2F]/25 dark:bg-[#D9B679]/15 dark:text-[#D9B679] dark:border-[#D9B679]/30',
      dot: 'bg-[#6B1D2F] dark:bg-[#D9B679]',
    };
  }
  if (lower.includes('manager')) {
    return {
      label: 'Manager',
      classes:
        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
      dot: 'bg-amber-500',
    };
  }
  if (lower.includes('reception')) {
    return {
      label: 'Receptionist',
      classes:
        'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60',
      dot: 'bg-sky-500',
    };
  }
  if (lower.includes('staff') || lower.includes('stylist')) {
    return {
      label: 'Stylist',
      classes:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
      dot: 'bg-emerald-500',
    };
  }
  return {
    label: roleName,
    classes:
      'bg-stone-100 text-stone-700 border-stone-200 dark:bg-[#24211F] dark:text-[#D5CEC7] dark:border-[#342F2D]',
    dot: 'bg-stone-500',
  };
}

/* ------------------------- SCREEN 10: USERS ------------------------- */
export function UsersPage({
  users,
  roles,
  defaultPageSize = 25,
  onInviteUser,
  onUpdateUser,
  onViewUserDetails,
}: {
  users: UserAccount[];
  roles: RoleDefinition[];
  defaultPageSize?: 10 | 25 | 50;
  onInviteUser: (draft: { name: string; email: string; role: string }) => void;
  onUpdateUser: (id: string, patch: Partial<UserAccount>) => void;
  onViewUserDetails: (userId: string) => void;
}) {
  const [nameFilter, setNameFilter] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [showAuditCols, setShowAuditCols] = useState(false);
  const [pageSize, setPageSize] = useState<number>(defaultPageSize);
  const [page, setPage] = useState(1);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [invName, setInvName] = useState('');
  const [invEmail, setInvEmail] = useState('');
  const [invRole, setInvRole] = useState(roles[1]?.name || 'Staff');

  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (nameFilter.trim() && !u.name.toLowerCase().includes(nameFilter.trim().toLowerCase())) {
        return false;
      }
      if (emailFilter.trim() && !u.email.toLowerCase().includes(emailFilter.trim().toLowerCase())) {
        return false;
      }
      if (roleFilter.trim() && !u.role.toLowerCase().includes(roleFilter.trim().toLowerCase())) {
        return false;
      }
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;
      return true;
    });
  }, [users, nameFilter, emailFilter, roleFilter, statusFilter]);

  const activeCount = useMemo(() => users.filter((u) => u.status === 'Active').length, [users]);
  const adminCount = useMemo(
    () => users.filter((u) => u.role.toLowerCase().includes('admin')).length,
    [users]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedUsers = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim() || !invEmail.trim()) return;
    onInviteUser({ name: invName.trim(), email: invEmail.trim(), role: invRole });
    setInviteOpen(false);
    setInvName('');
    setInvEmail('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-stone-900 dark:text-[#F5F5F4]">
              Users
            </h1>
            <span
              title="Every workspace login maps to a role bundle defined in Roles."
              className="text-stone-400 hover:text-stone-600 dark:text-[#8E8780] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-stone-500 dark:text-[#A19B95]">
            The people in your workspace, their permission bundles, and live account status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAuditCols((v) => !v)}
            className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
              showAuditCols
                ? 'border-[#6B1D2F]/30 bg-[#6B1D2F]/5 text-[#6B1D2F] dark:border-[#D9B679]/40 dark:bg-[#D9B679]/10 dark:text-[#D9B679]'
                : 'border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] text-stone-700 dark:text-[#B8B1AA] hover:bg-stone-50 dark:hover:bg-[#1D1B1A]'
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" />
            <span>{showAuditCols ? 'Hide audit columns' : 'Show audit columns'}</span>
          </button>

          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white whitespace-nowrap shadow-xs transition-colors"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Invite User</span>
          </button>
        </div>
      </div>

      {/* Quick Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-stone-500 dark:text-[#A19B95]">
              Total Accounts
            </div>
            <div className="mt-1 text-2xl font-display font-semibold tabular-nums text-stone-900 dark:text-[#F5F5F4]">
              {users.length}
            </div>
          </div>
          <div className="h-10 w-10 rounded-lg bg-stone-100 dark:bg-[#23201E] flex items-center justify-center text-stone-600 dark:text-[#D5CEC7]">
            <UsersIcon className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-stone-500 dark:text-[#A19B95]">
              Active Logins
            </div>
            <div className="mt-1 text-2xl font-display font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
              {activeCount}
            </div>
          </div>
          <div className="h-10 w-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-stone-500 dark:text-[#A19B95]">
              Administrators
            </div>
            <div className="mt-1 text-2xl font-display font-semibold tabular-nums text-[#6B1D2F] dark:text-[#D9B679]">
              {adminCount}
            </div>
          </div>
          <div className="h-10 w-10 rounded-lg bg-[#6B1D2F]/10 dark:bg-[#D9B679]/15 flex items-center justify-center text-[#6B1D2F] dark:text-[#D9B679]">
            <ShieldCheck className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Directory Table */}
      <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] overflow-hidden">
        <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF9F6] dark:bg-[#1D1B1A] border-b border-stone-200 dark:border-[#2B2725] text-xs font-semibold text-stone-600 dark:text-[#A19B95]">
                <th className="py-3 px-4 w-14 whitespace-nowrap">Action</th>
                <th className="py-3 px-4 whitespace-nowrap">User</th>
                <th className="py-3 px-4 whitespace-nowrap">Email</th>
                <th className="py-3 px-4 whitespace-nowrap">Role & Permission</th>
                <th className="py-3 px-4 whitespace-nowrap">Access Status</th>
                {showAuditCols && (
                  <>
                    <th className="py-3 px-4 whitespace-nowrap">Created at</th>
                    <th className="py-3 px-4 whitespace-nowrap">Updated at</th>
                    <th className="py-3 px-4 whitespace-nowrap">Created by</th>
                    <th className="py-3 px-4 whitespace-nowrap">Updated by</th>
                  </>
                )}
              </tr>
              <tr className="bg-[#FDFCFA] dark:bg-[#181615] border-b border-stone-200/80 dark:border-[#262321]">
                <th className="py-2 px-4" />
                <th className="py-2 px-4">
                  <input
                    type="text"
                    value={nameFilter}
                    onChange={(e) => {
                      setNameFilter(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Filter name..."
                    aria-label="Filter by name"
                    className="w-40 px-2.5 py-1 text-xs font-normal rounded-md border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] focus:outline-none focus:border-[#6B1D2F]"
                  />
                </th>
                <th className="py-2 px-4">
                  <input
                    type="text"
                    value={emailFilter}
                    onChange={(e) => {
                      setEmailFilter(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Filter email..."
                    aria-label="Filter by email"
                    className="w-44 px-2.5 py-1 text-xs font-normal rounded-md border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] focus:outline-none focus:border-[#6B1D2F]"
                  />
                </th>
                <th className="py-2 px-4">
                  <input
                    type="text"
                    value={roleFilter}
                    onChange={(e) => {
                      setRoleFilter(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Role..."
                    aria-label="Filter by role"
                    className="w-28 px-2.5 py-1 text-xs font-normal rounded-md border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] focus:outline-none focus:border-[#6B1D2F]"
                  />
                </th>
                <th className="py-2 px-4">
                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value as 'All' | 'Active' | 'Inactive');
                      setPage(1);
                    }}
                    aria-label="Filter by status"
                    className="px-2.5 py-1 text-xs font-normal rounded-md border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] focus:outline-none focus:border-[#6B1D2F]"
                  >
                    <option value="All">All</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </th>
                {showAuditCols && <th colSpan={4} />}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-[#262321]">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={showAuditCols ? 9 : 5}
                    className="py-12 px-6 text-center"
                  >
                    <p className="text-sm font-medium text-stone-900 dark:text-[#F5F5F4]">
                      No user accounts match the current filters
                    </p>
                    <p className="mt-1 text-xs text-stone-500 dark:text-[#A19B95]">
                      Reset column filters or invite a new workspace member.
                    </p>
                    <div className="mt-3 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setNameFilter('');
                          setEmailFilter('');
                          setRoleFilter('');
                          setStatusFilter('All');
                          setPage(1);
                        }}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#1D1B1A]"
                      >
                        Reset filters
                      </button>
                      <button
                        type="button"
                        onClick={() => setInviteOpen(true)}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] text-white"
                      >
                        + Invite User
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((u) => {
                  const roleStyle = getRoleBadgeStyle(u.role);
                  const isActive = u.status === 'Active';
                  return (
                    <tr
                      key={u.id}
                      onClick={() => onViewUserDetails(u.id)}
                      className="cursor-pointer hover:bg-[#FAF9F6] dark:hover:bg-[#1D1B1A] transition-colors"
                    >
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setEditingUser(u)}
                          className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 dark:text-[#A19B95] dark:hover:bg-[#2A2624]"
                          aria-label={`Manage ${u.name}`}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <span className="h-8 w-8 rounded-full bg-stone-100 dark:bg-[#262220] border border-stone-200 dark:border-[#342F2D] flex items-center justify-center text-xs font-semibold text-stone-700 dark:text-[#E7E2DC] shrink-0">
                            {getUserInitials(u.name)}
                          </span>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onViewUserDetails(u.id)}
                              className="font-medium text-stone-900 dark:text-[#F4F1EE] text-left hover:text-[#6B1D2F] dark:hover:text-[#D9B679] hover:underline truncate block"
                            >
                              {u.name}
                            </button>
                            {u.linkedStaffName && (
                              <span className="text-[11px] text-stone-400 dark:text-[#8E8780]">
                                Linked staff profile
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-stone-600 dark:text-[#A19B95]">
                        {u.email}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border ${roleStyle.classes}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${roleStyle.dot}`} />
                          <span>{u.role}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isActive}
                            aria-label={`Toggle ${u.name} active status`}
                            onClick={() =>
                              onUpdateUser(u.id, {
                                status: isActive ? 'Inactive' : 'Active',
                              })
                            }
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-150 ${
                              isActive
                                ? 'bg-emerald-600 dark:bg-emerald-500'
                                : 'bg-stone-300 dark:bg-[#3A3532]'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-150 ${
                                isActive ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                          <span
                            className={`text-xs font-medium ${
                              isActive
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-stone-500 dark:text-[#A8A29E]'
                            }`}
                          >
                            {u.status}
                          </span>
                        </div>
                      </td>
                      {showAuditCols && (
                        <>
                          <td className="py-3 px-4 font-mono-tabular text-xs text-stone-500">
                            {u.createdAt}
                          </td>
                          <td className="py-3 px-4 font-mono-tabular text-xs text-stone-500">
                            {u.updatedAt}
                          </td>
                          <td className="py-3 px-4 text-xs text-stone-500">{u.createdBy}</td>
                          <td className="py-3 px-4 text-xs text-stone-500">{u.updatedBy}</td>
                        </>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-stone-200 dark:border-[#262321] bg-[#FAF9F6] dark:bg-[#1D1B1A] flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600 dark:text-[#A19B95]">
          <div className="tabular-nums">
            Showing {filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length}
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
                className="px-2 py-1 rounded-md border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] tabular-nums"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </label>
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1 rounded border border-stone-200 dark:border-[#342F2D] disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="px-2 tabular-nums">
                  {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1 rounded border border-stone-200 dark:border-[#342F2D] disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Invite User Modal */}
      {inviteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        >
          <form
            onSubmit={handleInviteSubmit}
            className="w-[95vw] sm:w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#2C2826] p-4 sm:p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
                Invite User
              </h2>
              <button type="button" onClick={() => setInviteOpen(false)} aria-label="Close">
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                  Full name *
                </label>
                <input
                  type="text"
                  required
                  value={invName}
                  onChange={(e) => setInvName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={invEmail}
                  onChange={(e) => setInvEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                  Role
                </label>
                <select
                  value={invRole}
                  onChange={(e) => setInvRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="min-h-[42px] sm:min-h-0 px-4 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-[#342F2D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] sm:min-h-0 px-4 py-2 text-xs font-medium rounded-lg bg-[#6B1D2F] hover:bg-[#571625] text-white"
              >
                Send invite
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Manage User Modal */}
      {editingUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        >
          <div className="w-[95vw] sm:w-full max-w-sm max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#2C2826] p-4 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
                {editingUser.name}
              </h2>
              <button type="button" onClick={() => setEditingUser(null)} aria-label="Close">
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                  Assigned role
                </label>
                <select
                  value={editingUser.role}
                  onChange={(e) => {
                    onUpdateUser(editingUser.id, { role: e.target.value });
                    setEditingUser({ ...editingUser, role: e.target.value });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                  Account status
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Active', 'Inactive'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        onUpdateUser(editingUser.id, { status: st });
                        setEditingUser({ ...editingUser, status: st });
                      }}
                      className={`py-2 rounded-lg border font-medium transition-colors ${
                        editingUser.status === st
                          ? 'bg-[#6B1D2F] text-white border-[#6B1D2F]'
                          : 'border-stone-200 dark:border-[#342F2D] hover:bg-stone-50 dark:hover:bg-[#1D1B1A]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  onViewUserDetails(editingUser.id);
                  setEditingUser(null);
                }}
                className="min-h-[42px] sm:min-h-0 px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-[#342F2D] hover:bg-stone-50 dark:hover:bg-[#1D1B1A]"
              >
                Open Details
              </button>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="min-h-[42px] sm:min-h-0 px-4 py-2 text-xs font-medium rounded-lg bg-[#6B1D2F] text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------- SCREENS 17–22: USER DETAILS (/users/:id) ------------------------- */
export function UserDetailPage({
  user,
  roles,
  staffMembers,
  auditLogs,
  dateFormat,
  onBack,
  onUpdateUser,
  onNavigate,
}: {
  user: UserAccount;
  roles: RoleDefinition[];
  staffMembers: StaffMember[];
  auditLogs: AuditLogEntry[];
  dateFormat: 'relative' | 'exact';
  onBack: () => void;
  onUpdateUser: (id: string, patch: Partial<UserAccount>) => void;
  onNavigate: (route: RouteId) => void;
}) {
  const linkedStaff = useMemo(
    () =>
      staffMembers.find(
        (s) => s.linkedUserId === user.id || s.name === user.linkedStaffName
      ),
    [staffMembers, user.id, user.linkedStaffName]
  );

  const userLogs = useMemo(
    () =>
      auditLogs.filter(
        (log) =>
          log.actorUserId === user.id ||
          log.actor === user.name ||
          log.actor === user.email
      ),
    [auditLogs, user.id, user.name, user.email]
  );

  const initials = getUserInitials(user.name);
  const joinedValue =
    dateFormat === 'relative'
      ? user.joinedRelative || user.createdAt
      : user.createdAt;
  const roleBadge = getRoleBadgeStyle(user.role);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header + Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] hover:bg-stone-50 dark:hover:bg-[#23201E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Users</span>
          </button>
          <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-stone-900 dark:text-[#F5F5F4]">
            {user.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Change assigned role"
            value={user.role}
            onChange={(e) => onUpdateUser(user.id, { role: e.target.value })}
            className="min-h-[40px] sm:min-h-0 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514]"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.name}>
                Role: {r.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() =>
              onUpdateUser(user.id, {
                status: user.status === 'Active' ? 'Inactive' : 'Active',
              })
            }
            className="min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] hover:bg-stone-50 dark:hover:bg-[#1D1B1A]"
          >
            {user.status === 'Active' ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      </div>

      {/* Primary Identity & Role Card */}
      <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-stone-100 dark:border-[#262321]">
          <div className="h-14 w-14 rounded-full bg-stone-100 dark:bg-[#2A2524] border border-stone-200 dark:border-[#342F2D] flex items-center justify-center font-display text-lg font-semibold text-stone-900 dark:text-[#F4F1EE]">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
              {user.name}
            </h2>
            <p className="text-sm text-stone-500 dark:text-[#A19B95]">{user.email}</p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div>
            <dt className="text-xs font-medium text-stone-500 dark:text-[#8E8780]">Role</dt>
            <dd className="mt-1.5">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border ${roleBadge.classes}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${roleBadge.dot}`} />
                <span>{user.role}</span>
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-500 dark:text-[#8E8780]">Status</dt>
            <dd className="mt-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase rounded-full border ${
                  user.status === 'Active'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
                    : 'bg-stone-100 text-stone-600 border-stone-200 dark:bg-[#24211F] dark:text-[#A8A29E] dark:border-[#342F2D]'
                }`}
              >
                {user.status.toUpperCase()}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-500 dark:text-[#8E8780]">Joined</dt>
            <dd className="mt-1.5 text-stone-900 dark:text-[#F4F1EE] flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-stone-400" />
              <span>{joinedValue}</span>
            </dd>
          </div>
        </dl>
      </div>

      {/* Contextual Linked Staff + Audit Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-stone-900 dark:text-[#F5F5F4]">
              <UserSquare2 className="h-4 w-4 text-[#6B1D2F] dark:text-[#D9B679]" />
              <span>Linked Staff Profile</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('staff')}
              className="text-xs font-medium text-[#6B1D2F] dark:text-[#D9B679] hover:underline"
            >
              Manage in Staff
            </button>
          </div>

          {linkedStaff ? (
            <div className="rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-stone-200 dark:border-[#2B2725] p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-stone-500 dark:text-[#A19B95]">Specialization</span>
                <span className="font-medium text-stone-900 dark:text-[#F5F5F4]">
                  {linkedStaff.roleTitle}
                </span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-stone-500 dark:text-[#A19B95]">Shift hours</span>
                <span className="tabular-nums">
                  {linkedStaff.hours} · {linkedStaff.offDay}
                </span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-stone-500 dark:text-[#A19B95]">Incentive split</span>
                <span className="font-mono-tabular">
                  {linkedStaff.serviceIncentivePct}% services · {linkedStaff.productIncentivePct}% products
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-dashed border-stone-300 dark:border-[#342F2D] p-4 text-xs text-stone-500 dark:text-[#A19B95]">
              Administrative or reception login — not assigned as a bookable salon stylist profile.
            </div>
          )}
        </section>

        <section className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
              <Activity className="h-4 w-4 text-[#6B1D2F] dark:text-[#D9B679]" />
              <span>Recent Audit Activity</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="text-xs font-medium text-[#6B1D2F] dark:text-[#D9B679] hover:underline"
            >
              Full Audit Log
            </button>
          </div>

          {userLogs.length === 0 ? (
            <div className="rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-dashed border-stone-300 dark:border-[#342F2D] p-4 text-xs text-stone-500 dark:text-[#A19B95]">
              No state-changing audit events recorded for {user.name} yet.
            </div>
          ) : (
            <ul className="divide-y divide-stone-100 dark:divide-[#262321] text-xs">
              {userLogs.slice(0, 4).map((log) => (
                <li key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-stone-900 dark:text-[#F4F1EE]">
                      {log.action}
                    </div>
                    <div className="text-stone-500 dark:text-[#A19B95] truncate">
                      {log.summary || `${log.targetType}: ${log.target}`}
                    </div>
                  </div>
                  <span className="font-mono-tabular text-[11px] text-stone-400 shrink-0">
                    {log.time}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

/* ------------------------- SCREEN 11: ROLES ------------------------- */
const ALL_PERMISSION_OPTIONS = [
  'dashboard.view',
  'appointments.read',
  'appointments.write',
  'clients.read',
  'clients.write',
  'reminders.send',
  'services.read',
  'services.manage',
  'staff.read_schedule',
  'staff.view_compensation',
  'billing.create',
  'billing.refund',
  'inventory.read',
  'inventory.record_used',
  'inventory.adjust',
  'audit_log.view',
];

const MATRIX_CORE_MODULES: { label: string; perm: string }[] = [
  { label: 'Appointments', perm: 'appointments.write' },
  { label: 'Clients', perm: 'clients.write' },
  { label: 'Billing POS', perm: 'billing.create' },
  { label: 'Refunds', perm: 'billing.refund' },
  { label: 'Services', perm: 'services.manage' },
  { label: 'Inventory', perm: 'inventory.adjust' },
  { label: 'Reminders', perm: 'reminders.send' },
  { label: 'Audit Log', perm: 'audit_log.view' },
];

export function RolesPage({
  roles,
  users,
  onCreateRole,
  onUpdateRole,
}: {
  roles: RoleDefinition[];
  users: UserAccount[];
  onCreateRole: (role: Omit<RoleDefinition, 'id'>) => void;
  onUpdateRole: (id: string, patch: Partial<RoleDefinition>) => void;
}) {
  const [selectedRole, setSelectedRole] = useState<RoleDefinition | null>(null);
  const [newRoleOpen, setNewRoleOpen] = useState(false);
  const [rName, setRName] = useState('');
  const [rDesc, setRDesc] = useState('');
  const [rPerms, setRPerms] = useState<string[]>(['appointments.read', 'clients.read']);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rName.trim()) return;
    onCreateRole({
      name: rName.trim(),
      description: rDesc.trim() || 'Custom permission bundle.',
      membersCount: 0,
      permissionsCount: rPerms.length,
      colorHex: '#6B1D2F',
      permissions: rPerms,
    });
    setNewRoleOpen(false);
    setRName('');
    setRDesc('');
  };

  const toggleMatrixPermission = (role: RoleDefinition, perm: string) => {
    if (role.isSystem) return;
    const has = role.permissions.includes(perm);
    const updated = has
      ? role.permissions.filter((p) => p !== perm)
      : [...role.permissions, perm];
    onUpdateRole(role.id, {
      permissions: updated,
      permissionsCount: updated.length,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-stone-900 dark:text-[#F5F5F4]">
            Roles &amp; Permissions
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-[#A19B95]">
            Roles are editable permission bundles controlling access across desk, operations, and admin modules.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewRoleOpen(true)}
          className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white self-start whitespace-nowrap shadow-xs transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Role</span>
        </button>
      </div>

      {/* Role Matrix Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {roles.map((role) => {
          const liveMembers = users.filter((u) => u.role === role.name).length;
          const badge = getRoleBadgeStyle(role.name);
          return (
            <div
              key={role.id}
              onClick={() => setSelectedRole(role)}
              className="group cursor-pointer rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-stone-300 dark:hover:border-[#3A3532] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border border-stone-200 dark:border-[#2E2A27] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                    >
                      <Shield className="h-4 w-4" style={{ color: role.colorHex }} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-sm font-display font-semibold text-stone-900 dark:text-[#F4F1EE] truncate">
                        {role.name}
                      </h2>
                      <span
                        className={`mt-0.5 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-full border ${badge.classes}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                        <span>{badge.label}</span>
                      </span>
                    </div>
                  </div>
                  {role.isSystem && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border border-stone-200 dark:border-[#342F2D] text-stone-500 dark:text-[#A19B95] shrink-0">
                      <Lock className="h-3 w-3" />
                      <span>System</span>
                    </span>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-stone-500 dark:text-[#A19B95]">
                  {role.description}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-stone-100 dark:border-[#262321]">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-500 dark:text-[#A19B95]">
                    <strong className="font-mono-tabular font-semibold text-stone-900 dark:text-[#F4F1EE]">
                      {liveMembers}
                    </strong>{' '}
                    {liveMembers === 1 ? 'member' : 'members'}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#6B1D2F] dark:text-[#D9B679]">
                    {role.permissionsCount} permissions
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] font-medium text-[#6B1D2F] dark:text-[#D9B679] opacity-80 group-hover:opacity-100">
                  <span>{role.isSystem ? 'View system bundle' : 'Edit permissions'}</span>
                  <span>→</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Role & Capability Matrix Table */}
      <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-stone-200 dark:border-[#262321] bg-[#FAF9F6] dark:bg-[#1D1B1A] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
              Permission Matrix
            </h2>
            <p className="text-xs text-stone-500 dark:text-[#A19B95]">
              Click any capability cell for custom roles to toggle access, or click a role row to inspect all {ALL_PERMISSION_OPTIONS.length} keys.
            </p>
          </div>
        </div>
        <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF9F6] dark:bg-[#1D1B1A] border-b border-stone-200 dark:border-[#2B2725] text-xs font-semibold text-stone-600 dark:text-[#A19B95]">
                <th className="py-3 px-4 whitespace-nowrap">Role</th>
                <th className="py-3 px-4 whitespace-nowrap">Description</th>
                {MATRIX_CORE_MODULES.map((mod) => (
                  <th key={mod.perm} className="py-3 px-2.5 text-center whitespace-nowrap">
                    {mod.label}
                  </th>
                ))}
                <th className="py-3 px-4 text-right whitespace-nowrap">Members</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Total Perms</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-[#262321]">
              {roles.map((role) => {
                const liveMembers = users.filter((u) => u.role === role.name).length;
                const badge = getRoleBadgeStyle(role.name);
                return (
                  <tr
                    key={role.id}
                    onClick={() => setSelectedRole(role)}
                    className="cursor-pointer hover:bg-[#FAF9F6] dark:hover:bg-[#1D1B1A] transition-colors"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 shrink-0" style={{ color: role.colorHex }} />
                        <span className="font-medium text-stone-900 dark:text-[#F4F1EE]">
                          {role.name}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full border ${badge.classes}`}
                        >
                          {badge.label}
                        </span>
                        {role.isSystem && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium rounded border border-stone-200 dark:border-[#342F2D] text-stone-500">
                            <Lock className="h-2.5 w-2.5" />
                            <span>System</span>
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-stone-500 dark:text-[#A19B95] min-w-[200px] max-w-[260px]">
                      {role.description}
                    </td>
                    {MATRIX_CORE_MODULES.map((mod) => {
                      const granted = role.isSystem || role.permissions.includes(mod.perm);
                      return (
                        <td
                          key={mod.perm}
                          className="py-3.5 px-2.5 text-center"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleMatrixPermission(role, mod.perm);
                          }}
                        >
                          <button
                            type="button"
                            disabled={Boolean(role.isSystem)}
                            title={
                              role.isSystem
                                ? 'System Administrator has full access'
                                : `Toggle ${mod.perm} for ${role.name}`
                            }
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-md border text-xs transition-colors ${
                              granted
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
                                : 'bg-stone-50 text-stone-300 border-stone-200 dark:bg-[#1D1B1A] dark:text-[#4A4540] dark:border-[#2C2826]'
                            } ${role.isSystem ? 'cursor-default' : 'hover:border-[#6B1D2F]'}`}
                          >
                            {granted ? '✓' : '—'}
                          </button>
                        </td>
                      );
                    })}
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-medium">
                      {liveMembers}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-[#6B1D2F] dark:text-[#D9B679]">
                      {role.permissionsCount}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Permissions Inspector */}
      {selectedRole && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        >
          <div className="w-[95vw] sm:w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#2C2826] p-4 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
                  {selectedRole.name} ({selectedRole.permissionsCount} permissions)
                </h2>
                <p className="text-xs text-stone-500 dark:text-[#A19B95]">
                  {selectedRole.description}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedRole(null)} aria-label="Close">
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>

            {selectedRole.isSystem ? (
              <div className="p-4 rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-stone-200 dark:border-[#2B2725] text-xs space-y-1.5">
                <div className="font-semibold flex items-center gap-1.5 text-stone-900 dark:text-[#F4F1EE]">
                  <Lock className="h-3.5 w-3.5" />
                  <span>System role is immutable</span>
                </div>
                <p className="text-stone-500 dark:text-[#A19B95]">
                  Administrator includes all 46 permissions including Salon Setup, Users, and Roles.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto p-1">
                {ALL_PERMISSION_OPTIONS.map((perm) => {
                  const checked = selectedRole.permissions.includes(perm);
                  return (
                    <label
                      key={perm}
                      className="flex items-center gap-2 p-2 rounded-lg border border-stone-200 dark:border-[#2B2725] text-xs cursor-pointer hover:bg-[#FAF9F6] dark:hover:bg-[#1D1B1A]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const updated = e.target.checked
                            ? [...selectedRole.permissions, perm]
                            : selectedRole.permissions.filter((p) => p !== perm);
                          onUpdateRole(selectedRole.id, {
                            permissions: updated,
                            permissionsCount: updated.length,
                          });
                          setSelectedRole({
                            ...selectedRole,
                            permissions: updated,
                            permissionsCount: updated.length,
                          });
                        }}
                      />
                      <span className="font-mono-tabular">{perm}</span>
                    </label>
                  );
                })}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedRole(null)}
                className="min-h-[42px] sm:min-h-0 px-4 py-2 text-xs font-medium rounded-lg bg-[#6B1D2F] text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Role Modal */}
      {newRoleOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        >
          <form
            onSubmit={handleCreate}
            className="w-[95vw] sm:w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#2C2826] p-4 sm:p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F4F1EE]">
                New Role
              </h2>
              <button type="button" onClick={() => setNewRoleOpen(false)} aria-label="Close">
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <input
                type="text"
                required
                placeholder="Role name (e.g. Senior Reception)"
                value={rName}
                onChange={(e) => setRName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
              />
              <input
                type="text"
                placeholder="Short description"
                value={rDesc}
                onChange={(e) => setRDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto p-1 text-xs">
                {ALL_PERMISSION_OPTIONS.map((perm) => (
                  <label
                    key={perm}
                    className="flex items-center gap-2 p-1.5 rounded-lg border border-stone-200 dark:border-[#2B2725] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={rPerms.includes(perm)}
                      onChange={(e) =>
                        setRPerms((prev) =>
                          e.target.checked ? [...prev, perm] : prev.filter((p) => p !== perm)
                        )
                      }
                    />
                    <span className="font-mono-tabular">{perm}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewRoleOpen(false)}
                className="min-h-[42px] sm:min-h-0 px-4 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-[#342F2D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] sm:min-h-0 px-4 py-2 text-xs font-medium rounded-lg bg-[#6B1D2F] text-white"
              >
                Create role
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ------------------------- SCREEN 12: AUDIT LOG ------------------------- */
export function AuditLogPage({
  logs,
  users = [],
  defaultPageSize = 25,
  onViewUserDetails,
}: {
  logs: AuditLogEntry[];
  users?: UserAccount[];
  defaultPageSize?: 10 | 25 | 50;
  onViewUserDetails?: (userId: string) => void;
}) {
  const [dateFilter, setDateFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [actorFilter, setActorFilter] = useState('All');
  const [targetTypeFilter, setTargetTypeFilter] = useState('All');
  const [pageSize, setPageSize] = useState<number>(defaultPageSize);
  const [page, setPage] = useState(1);

  const uniqueActions = useMemo(() => Array.from(new Set(logs.map((l) => l.action))), [logs]);
  const uniqueActors = useMemo(() => Array.from(new Set(logs.map((l) => l.actor))), [logs]);
  const uniqueTargetTypes = useMemo(() => Array.from(new Set(logs.map((l) => l.targetType))), [logs]);

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      if (actionFilter !== 'All' && l.action !== actionFilter) return false;
      if (categoryFilter !== 'All' && l.category !== categoryFilter) return false;
      if (actorFilter !== 'All' && l.actor !== actorFilter) return false;
      if (targetTypeFilter !== 'All' && l.targetType !== targetTypeFilter) return false;
      if (dateFilter && !l.time.toLowerCase().includes(dateFilter.toLowerCase())) return false;
      return true;
    });
  }, [logs, actionFilter, categoryFilter, actorFilter, targetTypeFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleExport = () => {
    const header = 'Time,Action,Category,Actor,Target type,Target,Result,Summary';
    const rows = filtered.map((l) =>
      [
        `"${l.time}"`,
        `"${l.action}"`,
        l.category,
        `"${l.actor}"`,
        `"${l.targetType}"`,
        `"${l.target}"`,
        l.result,
        `"${l.summary.replace(/"/g, '""')}"`,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'glaamm-room-audit-log.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-stone-900 dark:text-[#F5F5F4]">
            Audit Log
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-[#A19B95]">
            Every state-changing action across the system, captured immutably.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#342F2D] text-stone-900 dark:text-[#F5F5F4] hover:bg-stone-50 dark:hover:bg-[#1D1B1A] self-start"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </button>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] overflow-hidden">
        <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF9F6] dark:bg-[#1D1B1A] border-b border-stone-200 dark:border-[#2B2725] text-xs font-semibold text-stone-600 dark:text-[#A19B95]">
                <th className="py-3 px-3.5 whitespace-nowrap">Time</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Action</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Category</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Actor</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Target type</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Target</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Result</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Summary</th>
              </tr>
              <tr className="bg-[#FDFCFA] dark:bg-[#181615] border-b border-stone-200/80 dark:border-[#262321]">
                <th className="py-2 px-3.5">
                  <input
                    type="text"
                    value={dateFilter}
                    onChange={(e) => {
                      setDateFilter(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Dec 10..."
                    aria-label="Filter by date text"
                    className="w-28 px-2 py-1 text-xs font-normal rounded-md border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  />
                </th>
                <th className="py-2 px-3.5">
                  <select
                    value={actionFilter}
                    onChange={(e) => {
                      setActionFilter(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Filter by action"
                    className="px-2 py-1 text-xs font-normal rounded-md border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  >
                    <option value="All">All</option>
                    {uniqueActions.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </th>
                <th className="py-2 px-3.5">
                  <select
                    value={categoryFilter}
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Filter by category"
                    className="px-2 py-1 text-xs font-normal rounded-md border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  >
                    <option value="All">All</option>
                    <option value="login">login</option>
                    <option value="create">create</option>
                    <option value="update">update</option>
                    <option value="logout">logout</option>
                    <option value="other">other</option>
                  </select>
                </th>
                <th className="py-2 px-3.5">
                  <select
                    value={actorFilter}
                    onChange={(e) => {
                      setActorFilter(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Filter by actor"
                    className="px-2 py-1 text-xs font-normal rounded-md border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] max-w-[140px]"
                  >
                    <option value="All">All</option>
                    {uniqueActors.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </th>
                <th className="py-2 px-3.5">
                  <select
                    value={targetTypeFilter}
                    onChange={(e) => {
                      setTargetTypeFilter(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Filter by target type"
                    className="px-2 py-1 text-xs font-normal rounded-md border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  >
                    <option value="All">All</option>
                    {uniqueTargetTypes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </th>
                <th colSpan={3} />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-[#262321]">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 px-6 text-center">
                    <p className="text-sm font-medium text-stone-900 dark:text-[#F5F5F4]">
                      No audit entries match your filters
                    </p>
                    <p className="mt-1 text-xs text-stone-500 dark:text-[#A19B95]">
                      Clear the filters to inspect all recorded workspace events.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setDateFilter('');
                        setActionFilter('All');
                        setCategoryFilter('All');
                        setActorFilter('All');
                        setTargetTypeFilter('All');
                        setPage(1);
                      }}
                      className="mt-3 px-3.5 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#1D1B1A]"
                    >
                      Reset filters
                    </button>
                  </td>
                </tr>
              ) : (
                paginated.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1D1B1A]">
                  <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-stone-500 dark:text-[#A19B95] whitespace-nowrap">
                    {entry.time}
                  </td>
                  <td className="py-2.5 px-3.5 font-medium text-stone-900 dark:text-[#F4F1EE] whitespace-nowrap">
                    {entry.action}
                  </td>
                  <td className="py-2.5 px-3.5">
                    <span className="px-2 py-0.5 text-[11px] font-medium rounded-md border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] text-stone-700 dark:text-[#D5CEC7]">
                      {entry.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 text-xs text-stone-700 dark:text-[#D5CEC7] max-w-[180px] truncate">
                    {(() => {
                      const matched = users.find(
                        (u) =>
                          u.id === entry.actorUserId ||
                          u.name === entry.actor ||
                          u.email === entry.actor
                      );
                      if (matched && onViewUserDetails) {
                        return (
                          <button
                            type="button"
                            onClick={() => onViewUserDetails(matched.id)}
                            className="text-[#6B1D2F] dark:text-[#D9B679] hover:underline font-medium"
                          >
                            {entry.actor}
                          </button>
                        );
                      }
                      return entry.actor;
                    })()}
                  </td>
                  <td className="py-2.5 px-3.5 text-xs whitespace-nowrap">{entry.targetType}</td>
                  <td className="py-2.5 px-3.5 text-xs text-stone-500 dark:text-[#A19B95] max-w-[200px] truncate">
                    {entry.target}
                  </td>
                  <td className="py-2.5 px-3.5">
                    <span
                      className={`text-xs font-medium ${
                        entry.result === 'success'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {entry.result}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 text-xs text-stone-500 dark:text-[#A19B95] max-w-[260px] truncate">
                    {entry.summary || '—'}
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-stone-200 dark:border-[#262321] bg-[#FAF9F6] dark:bg-[#1D1B1A] flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600 dark:text-[#A19B95]">
          <div className="tabular-nums">
            Showing {filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length}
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
                className="px-2 py-1 rounded-md border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] tabular-nums"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </label>
            <div className="flex items-center gap-1.5 tabular-nums">
              {totalPages > 1 && (
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1 rounded border border-stone-200 dark:border-[#342F2D] disabled:opacity-40"
                  aria-label="Previous audit page"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
              )}
              <span>
                Page {currentPage} of {totalPages}
              </span>
              {totalPages > 1 && (
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1 rounded border border-stone-200 dark:border-[#342F2D] disabled:opacity-40"
                  aria-label="Next audit page"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
