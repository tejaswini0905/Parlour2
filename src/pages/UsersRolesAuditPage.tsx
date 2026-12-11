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
        'bg-[#9A5C6B]/10 text-[#9A5C6B] border-[#9A5C6B]/25 dark:bg-[#D49AA8]/15 dark:text-[#D49AA8] dark:border-[#D49AA8]/30',
      dot: 'bg-[#9A5C6B] dark:bg-[#D49AA8]',
    };
  }
  if (lower.includes('manager')) {
    return {
      label: 'Manager',
      classes:
        'bg-[#FCF6EC] text-[#A16B32] border-[#EAD4B8] dark:bg-[#362A20] dark:text-[#E3B36F] dark:border-[#564331]',
      dot: 'bg-[#FCF6EC]0',
    };
  }
  if (lower.includes('reception')) {
    return {
      label: 'Receptionist',
      classes:
        'bg-[#EFF5F8] text-[#54758C] border-[#C8DAE6] dark:bg-[#212E37] dark:text-[#94BBD4] dark:border-[#354A59]',
      dot: 'bg-[#EFF5F8]0',
    };
  }
  if (lower.includes('staff') || lower.includes('stylist')) {
    return {
      label: 'Stylist',
      classes:
        'bg-[#EDF4EF] text-[#527B60] border-[#C6DCCD] dark:bg-[#223228] dark:text-[#91C49D] dark:border-[#36503F]',
      dot: 'bg-[#EDF4EF]0',
    };
  }
  return {
    label: roleName,
    classes:
      'bg-[#F4E9E7] text-[#403536] border-[#E8DCD8] dark:bg-[#382B32] dark:text-[#F4EDEF] dark:border-[#493740]',
    dot: 'bg-[#FAF5F3]0',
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
            <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-[#403536] dark:text-[#F4EDEF]">
              Users
            </h1>
            <span
              title="Every workspace login maps to a role bundle defined in Roles."
              className="text-[#806E70] hover:text-[#806E70] dark:text-[#C2AEB5] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-[#806E70] dark:text-[#C2AEB5]">
            The people in your workspace, their permission bundles, and live account status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAuditCols((v) => !v)}
            className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
              showAuditCols
                ? 'border-[#9A5C6B]/30 bg-[#9A5C6B]/5 text-[#9A5C6B] dark:border-[#D49AA8]/40 dark:bg-[#D49AA8]/10 dark:text-[#D49AA8]'
                : 'border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] text-[#403536] dark:text-[#C2AEB5] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32]'
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" />
            <span>{showAuditCols ? 'Hide audit columns' : 'Show audit columns'}</span>
          </button>

          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] whitespace-nowrap shadow-xs transition-colors"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Invite User</span>
          </button>
        </div>
      </div>

      {/* Quick Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-[#806E70] dark:text-[#C2AEB5]">
              Total Accounts
            </div>
            <div className="mt-1 text-2xl font-display font-semibold tabular-nums text-[#403536] dark:text-[#F4EDEF]">
              {users.length}
            </div>
          </div>
          <div className="h-10 w-10 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] flex items-center justify-center text-[#806E70] dark:text-[#F4EDEF]">
            <UsersIcon className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-[#806E70] dark:text-[#C2AEB5]">
              Active Logins
            </div>
            <div className="mt-1 text-2xl font-display font-semibold tabular-nums text-[#527B60] dark:text-[#91C49D]">
              {activeCount}
            </div>
          </div>
          <div className="h-10 w-10 rounded-lg bg-[#EDF4EF] dark:bg-[#223228] flex items-center justify-center text-[#527B60] dark:text-[#91C49D]">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-[#806E70] dark:text-[#C2AEB5]">
              Administrators
            </div>
            <div className="mt-1 text-2xl font-display font-semibold tabular-nums text-[#9A5C6B] dark:text-[#D49AA8]">
              {adminCount}
            </div>
          </div>
          <div className="h-10 w-10 rounded-lg bg-[#9A5C6B]/10 dark:bg-[#D49AA8]/15 flex items-center justify-center text-[#9A5C6B] dark:text-[#D49AA8]">
            <ShieldCheck className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Directory Table */}
      <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] overflow-hidden">
        <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F4E9E7] dark:bg-[#382B32] border-b border-[#E8DCD8] dark:border-[#493740] text-xs font-semibold text-[#806E70] dark:text-[#C2AEB5]">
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
              <tr className="bg-[#FAF5F3] dark:bg-[#2D2429] border-b border-[#E8DCD8] dark:border-[#493740]">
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
                    className="w-40 px-2.5 py-1 text-xs font-normal rounded-md border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] focus:outline-none focus:border-[#9A5C6B]"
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
                    className="w-44 px-2.5 py-1 text-xs font-normal rounded-md border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] focus:outline-none focus:border-[#9A5C6B]"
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
                    className="w-28 px-2.5 py-1 text-xs font-normal rounded-md border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] focus:outline-none focus:border-[#9A5C6B]"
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
                    className="px-2.5 py-1 text-xs font-normal rounded-md border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] focus:outline-none focus:border-[#9A5C6B]"
                  >
                    <option value="All">All</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </th>
                {showAuditCols && <th colSpan={4} />}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DCD8] dark:divide-[#493740]">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={showAuditCols ? 9 : 5}
                    className="py-12 px-6 text-center"
                  >
                    <p className="text-sm font-medium text-[#403536] dark:text-[#F4EDEF]">
                      No user accounts match the current filters
                    </p>
                    <p className="mt-1 text-xs text-[#806E70] dark:text-[#C2AEB5]">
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
                        className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#382B32]"
                      >
                        Reset filters
                      </button>
                      <button
                        type="button"
                        onClick={() => setInviteOpen(true)}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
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
                      className="cursor-pointer hover:bg-[#F4E9E7] dark:hover:bg-[#382B32] transition-colors"
                    >
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setEditingUser(u)}
                          className="p-1.5 rounded-lg text-[#806E70] hover:text-[#403536] hover:bg-[#F4E9E7] dark:text-[#C2AEB5] dark:hover:bg-[#382B32]"
                          aria-label={`Manage ${u.name}`}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <span className="h-8 w-8 rounded-full bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] flex items-center justify-center text-xs font-semibold text-[#403536] dark:text-[#F4EDEF] shrink-0">
                            {getUserInitials(u.name)}
                          </span>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onViewUserDetails(u.id)}
                              className="font-medium text-[#403536] dark:text-[#F4EDEF] text-left hover:text-[#9A5C6B] dark:hover:text-[#D49AA8] hover:underline truncate block"
                            >
                              {u.name}
                            </button>
                            {u.linkedStaffName && (
                              <span className="text-[11px] text-[#806E70] dark:text-[#C2AEB5]">
                                Linked staff profile
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#806E70] dark:text-[#C2AEB5]">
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
                                ? 'bg-[#527B60] dark:bg-[#91C49D] dark:bg-[#EDF4EF]0'
                                : 'bg-[#D9C6C2] dark:bg-[#493740]'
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
                                ? 'text-[#527B60] dark:text-[#91C49D]'
                                : 'text-[#806E70] dark:text-[#C2AEB5]'
                            }`}
                          >
                            {u.status}
                          </span>
                        </div>
                      </td>
                      {showAuditCols && (
                        <>
                          <td className="py-3 px-4 font-mono-tabular text-xs text-[#806E70]">
                            {u.createdAt}
                          </td>
                          <td className="py-3 px-4 font-mono-tabular text-xs text-[#806E70]">
                            {u.updatedAt}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#806E70]">{u.createdBy}</td>
                          <td className="py-3 px-4 text-xs text-[#806E70]">{u.updatedBy}</td>
                        </>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] flex flex-wrap items-center justify-between gap-3 text-xs text-[#806E70] dark:text-[#C2AEB5]">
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
                className="px-2 py-1 rounded-md border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] tabular-nums"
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
                  className="p-1 rounded border border-[#E8DCD8] dark:border-[#493740] disabled:opacity-40"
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
                  className="p-1 rounded border border-[#E8DCD8] dark:border-[#493740] disabled:opacity-40"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211B1E]/60 backdrop-blur-xs"
        >
          <form
            onSubmit={handleInviteSubmit}
            className="w-[95vw] sm:w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
                Invite User
              </h2>
              <button type="button" onClick={() => setInviteOpen(false)} aria-label="Close">
                <X className="h-4 w-4 text-[#806E70]" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                  Full name *
                </label>
                <input
                  type="text"
                  required
                  value={invName}
                  onChange={(e) => setInvName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={invEmail}
                  onChange={(e) => setInvEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                  Role
                </label>
                <select
                  value={invRole}
                  onChange={(e) => setInvRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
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
                className="min-h-[42px] sm:min-h-0 px-4 py-2 text-xs font-medium rounded-lg border border-[#E8DCD8] dark:border-[#493740]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] sm:min-h-0 px-4 py-2 text-xs font-medium rounded-lg bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211B1E]/60 backdrop-blur-xs"
        >
          <div className="w-[95vw] sm:w-full max-w-sm max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
                {editingUser.name}
              </h2>
              <button type="button" onClick={() => setEditingUser(null)} aria-label="Close">
                <X className="h-4 w-4 text-[#806E70]" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
                  Assigned role
                </label>
                <select
                  value={editingUser.role}
                  onChange={(e) => {
                    onUpdateUser(editingUser.id, { role: e.target.value });
                    setEditingUser({ ...editingUser, role: e.target.value });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#806E70] dark:text-[#C2AEB5] mb-1">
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
                          ? 'bg-[#9A5C6B] text-white border-[#9A5C6B] dark:bg-[#D49AA8] dark:text-[#211B1E] dark:border-[#D49AA8]'
                          : 'border-[#E8DCD8] dark:border-[#493740] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32]'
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
                className="min-h-[42px] sm:min-h-0 px-3 py-2 text-xs font-medium rounded-lg border border-[#E8DCD8] dark:border-[#493740] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32]"
              >
                Open Details
              </button>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="min-h-[42px] sm:min-h-0 px-4 py-2 text-xs font-medium rounded-lg bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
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
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Users</span>
          </button>
          <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-[#403536] dark:text-[#F4EDEF]">
            {user.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Change assigned role"
            value={user.role}
            onChange={(e) => onUpdateUser(user.id, { role: e.target.value })}
            className="min-h-[40px] sm:min-h-0 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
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
            className="min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32]"
          >
            {user.status === 'Active' ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      </div>

      {/* Primary Identity & Role Card */}
      <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-[#E8DCD8] dark:border-[#493740]">
          <div className="h-14 w-14 rounded-full bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] flex items-center justify-center font-display text-lg font-semibold text-[#403536] dark:text-[#F4EDEF]">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
              {user.name}
            </h2>
            <p className="text-sm text-[#806E70] dark:text-[#C2AEB5]">{user.email}</p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div>
            <dt className="text-xs font-medium text-[#806E70] dark:text-[#C2AEB5]">Role</dt>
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
            <dt className="text-xs font-medium text-[#806E70] dark:text-[#C2AEB5]">Status</dt>
            <dd className="mt-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase rounded-full border ${
                  user.status === 'Active'
                    ? 'bg-[#EDF4EF] text-[#527B60] border-[#C6DCCD] dark:bg-[#223228] dark:text-[#91C49D] dark:border-[#36503F]'
                    : 'bg-[#F4E9E7] text-[#806E70] border-[#E8DCD8] dark:bg-[#382B32] dark:text-[#C2AEB5] dark:border-[#493740]'
                }`}
              >
                {user.status.toUpperCase()}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#806E70] dark:text-[#C2AEB5]">Joined</dt>
            <dd className="mt-1.5 text-[#403536] dark:text-[#F4EDEF] flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-[#806E70]" />
              <span>{joinedValue}</span>
            </dd>
          </div>
        </dl>
      </div>

      {/* Contextual Linked Staff + Audit Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
              <UserSquare2 className="h-4 w-4 text-[#9A5C6B] dark:text-[#D49AA8]" />
              <span>Linked Staff Profile</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('staff')}
              className="text-xs font-medium text-[#9A5C6B] dark:text-[#D49AA8] hover:underline"
            >
              Manage in Staff
            </button>
          </div>

          {linkedStaff ? (
            <div className="rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-[#806E70] dark:text-[#C2AEB5]">Specialization</span>
                <span className="font-medium text-[#403536] dark:text-[#F4EDEF]">
                  {linkedStaff.roleTitle}
                </span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-[#806E70] dark:text-[#C2AEB5]">Shift hours</span>
                <span className="tabular-nums">
                  {linkedStaff.hours} · {linkedStaff.offDay}
                </span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-[#806E70] dark:text-[#C2AEB5]">Incentive split</span>
                <span className="font-mono-tabular">
                  {linkedStaff.serviceIncentivePct}% services · {linkedStaff.productIncentivePct}% products
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-dashed border-[#D9C6C2] dark:border-[#493740] p-4 text-xs text-[#806E70] dark:text-[#C2AEB5]">
              Administrative or reception login — not assigned as a bookable salon stylist profile.
            </div>
          )}
        </section>

        <section className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
              <Activity className="h-4 w-4 text-[#9A5C6B] dark:text-[#D49AA8]" />
              <span>Recent Audit Activity</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="text-xs font-medium text-[#9A5C6B] dark:text-[#D49AA8] hover:underline"
            >
              Full Audit Log
            </button>
          </div>

          {userLogs.length === 0 ? (
            <div className="rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-dashed border-[#D9C6C2] dark:border-[#493740] p-4 text-xs text-[#806E70] dark:text-[#C2AEB5]">
              No state-changing audit events recorded for {user.name} yet.
            </div>
          ) : (
            <ul className="divide-y divide-[#E8DCD8] dark:divide-[#493740] text-xs">
              {userLogs.slice(0, 4).map((log) => (
                <li key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-[#403536] dark:text-[#F4EDEF]">
                      {log.action}
                    </div>
                    <div className="text-[#806E70] dark:text-[#C2AEB5] truncate">
                      {log.summary || `${log.targetType}: ${log.target}`}
                    </div>
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[#806E70] shrink-0">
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
      colorHex: '#9A5C6B',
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
          <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-[#403536] dark:text-[#F4EDEF]">
            Roles &amp; Permissions
          </h1>
          <p className="mt-1 text-sm text-[#806E70] dark:text-[#C2AEB5]">
            Roles are editable permission bundles controlling access across desk, operations, and admin modules.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewRoleOpen(true)}
          className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] self-start whitespace-nowrap shadow-xs transition-colors"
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
              className="group cursor-pointer rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#D9C6C2] dark:hover:border-[#5E4853] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                    >
                      <Shield className="h-4 w-4" style={{ color: role.colorHex }} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-sm font-display font-semibold text-[#403536] dark:text-[#F4EDEF] truncate">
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
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border border-[#E8DCD8] dark:border-[#493740] text-[#806E70] dark:text-[#C2AEB5] shrink-0">
                      <Lock className="h-3 w-3" />
                      <span>System</span>
                    </span>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-[#806E70] dark:text-[#C2AEB5]">
                  {role.description}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#E8DCD8] dark:border-[#493740]">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#806E70] dark:text-[#C2AEB5]">
                    <strong className="font-mono-tabular font-semibold text-[#403536] dark:text-[#F4EDEF]">
                      {liveMembers}
                    </strong>{' '}
                    {liveMembers === 1 ? 'member' : 'members'}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#9A5C6B] dark:text-[#D49AA8]">
                    {role.permissionsCount} permissions
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] font-medium text-[#9A5C6B] dark:text-[#D49AA8] opacity-80 group-hover:opacity-100">
                  <span>{role.isSystem ? 'View system bundle' : 'Edit permissions'}</span>
                  <span>→</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Role & Capability Matrix Table */}
      <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
              Permission Matrix
            </h2>
            <p className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
              Click any capability cell for custom roles to toggle access, or click a role row to inspect all {ALL_PERMISSION_OPTIONS.length} keys.
            </p>
          </div>
        </div>
        <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F4E9E7] dark:bg-[#382B32] border-b border-[#E8DCD8] dark:border-[#493740] text-xs font-semibold text-[#806E70] dark:text-[#C2AEB5]">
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
            <tbody className="divide-y divide-[#E8DCD8] dark:divide-[#493740]">
              {roles.map((role) => {
                const liveMembers = users.filter((u) => u.role === role.name).length;
                const badge = getRoleBadgeStyle(role.name);
                return (
                  <tr
                    key={role.id}
                    onClick={() => setSelectedRole(role)}
                    className="cursor-pointer hover:bg-[#F4E9E7] dark:hover:bg-[#382B32] transition-colors"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 shrink-0" style={{ color: role.colorHex }} />
                        <span className="font-medium text-[#403536] dark:text-[#F4EDEF]">
                          {role.name}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full border ${badge.classes}`}
                        >
                          {badge.label}
                        </span>
                        {role.isSystem && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium rounded border border-[#E8DCD8] dark:border-[#493740] text-[#806E70]">
                            <Lock className="h-2.5 w-2.5" />
                            <span>System</span>
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#806E70] dark:text-[#C2AEB5] min-w-[200px] max-w-[260px]">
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
                                ? 'bg-[#EDF4EF] text-[#527B60] border-[#C6DCCD] dark:bg-[#223228] dark:text-[#91C49D] dark:border-[#36503F]'
                                : 'bg-[#FAF5F3] text-[#C99A9B]/60 border-[#E8DCD8] dark:bg-[#382B32] dark:text-[#806E70] dark:border-[#493740]'
                            } ${role.isSystem ? 'cursor-default' : 'hover:border-[#9A5C6B]'}`}
                          >
                            {granted ? '✓' : '—'}
                          </button>
                        </td>
                      );
                    })}
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-medium">
                      {liveMembers}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-[#9A5C6B] dark:text-[#D49AA8]">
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211B1E]/60 backdrop-blur-xs"
        >
          <div className="w-[95vw] sm:w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
                  {selectedRole.name} ({selectedRole.permissionsCount} permissions)
                </h2>
                <p className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                  {selectedRole.description}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedRole(null)} aria-label="Close">
                <X className="h-4 w-4 text-[#806E70]" />
              </button>
            </div>

            {selectedRole.isSystem ? (
              <div className="p-4 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] text-xs space-y-1.5">
                <div className="font-semibold flex items-center gap-1.5 text-[#403536] dark:text-[#F4EDEF]">
                  <Lock className="h-3.5 w-3.5" />
                  <span>System role is immutable</span>
                </div>
                <p className="text-[#806E70] dark:text-[#C2AEB5]">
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
                      className="flex items-center gap-2 p-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] text-xs cursor-pointer hover:bg-[#F4E9E7] dark:hover:bg-[#382B32]"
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
                className="min-h-[42px] sm:min-h-0 px-4 py-2 text-xs font-medium rounded-lg bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211B1E]/60 backdrop-blur-xs"
        >
          <form
            onSubmit={handleCreate}
            className="w-[95vw] sm:w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
                New Role
              </h2>
              <button type="button" onClick={() => setNewRoleOpen(false)} aria-label="Close">
                <X className="h-4 w-4 text-[#806E70]" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <input
                type="text"
                required
                placeholder="Role name (e.g. Senior Reception)"
                value={rName}
                onChange={(e) => setRName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
              />
              <input
                type="text"
                placeholder="Short description"
                value={rDesc}
                onChange={(e) => setRDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto p-1 text-xs">
                {ALL_PERMISSION_OPTIONS.map((perm) => (
                  <label
                    key={perm}
                    className="flex items-center gap-2 p-1.5 rounded-lg border border-[#E8DCD8] dark:border-[#493740] cursor-pointer"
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
                className="min-h-[42px] sm:min-h-0 px-4 py-2 text-xs font-medium rounded-lg border border-[#E8DCD8] dark:border-[#493740]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] sm:min-h-0 px-4 py-2 text-xs font-medium rounded-lg bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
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
          <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-[#403536] dark:text-[#F4EDEF]">
            Audit Log
          </h1>
          <p className="mt-1 text-sm text-[#806E70] dark:text-[#C2AEB5]">
            Every state-changing action across the system, captured immutably.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32] self-start"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </button>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] overflow-hidden">
        <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F4E9E7] dark:bg-[#382B32] border-b border-[#E8DCD8] dark:border-[#493740] text-xs font-semibold text-[#806E70] dark:text-[#C2AEB5]">
                <th className="py-3 px-3.5 whitespace-nowrap">Time</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Action</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Category</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Actor</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Target type</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Target</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Result</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Summary</th>
              </tr>
              <tr className="bg-[#FAF5F3] dark:bg-[#2D2429] border-b border-[#E8DCD8] dark:border-[#493740]">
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
                    className="w-28 px-2 py-1 text-xs font-normal rounded-md border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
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
                    className="px-2 py-1 text-xs font-normal rounded-md border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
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
                    className="px-2 py-1 text-xs font-normal rounded-md border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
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
                    className="px-2 py-1 text-xs font-normal rounded-md border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] max-w-[140px]"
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
                    className="px-2 py-1 text-xs font-normal rounded-md border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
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
            <tbody className="divide-y divide-[#E8DCD8] dark:divide-[#493740]">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 px-6 text-center">
                    <p className="text-sm font-medium text-[#403536] dark:text-[#F4EDEF]">
                      No audit entries match your filters
                    </p>
                    <p className="mt-1 text-xs text-[#806E70] dark:text-[#C2AEB5]">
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
                      className="mt-3 px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#382B32]"
                    >
                      Reset filters
                    </button>
                  </td>
                </tr>
              ) : (
                paginated.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#F4E9E7] dark:hover:bg-[#382B32]">
                  <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#806E70] dark:text-[#C2AEB5] whitespace-nowrap">
                    {entry.time}
                  </td>
                  <td className="py-2.5 px-3.5 font-medium text-[#403536] dark:text-[#F4EDEF] whitespace-nowrap">
                    {entry.action}
                  </td>
                  <td className="py-2.5 px-3.5">
                    <span className="px-2 py-0.5 text-[11px] font-medium rounded-md border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] text-[#403536] dark:text-[#F4EDEF]">
                      {entry.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 text-xs text-[#403536] dark:text-[#F4EDEF] max-w-[180px] truncate">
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
                            className="text-[#9A5C6B] dark:text-[#D49AA8] hover:underline font-medium"
                          >
                            {entry.actor}
                          </button>
                        );
                      }
                      return entry.actor;
                    })()}
                  </td>
                  <td className="py-2.5 px-3.5 text-xs whitespace-nowrap">{entry.targetType}</td>
                  <td className="py-2.5 px-3.5 text-xs text-[#806E70] dark:text-[#C2AEB5] max-w-[200px] truncate">
                    {entry.target}
                  </td>
                  <td className="py-2.5 px-3.5">
                    <span
                      className={`text-xs font-medium ${
                        entry.result === 'success'
                          ? 'text-[#527B60] dark:text-[#91C49D]'
                          : 'text-[#A64F59] dark:text-[#E59AA2]'
                      }`}
                    >
                      {entry.result}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 text-xs text-[#806E70] dark:text-[#C2AEB5] max-w-[260px] truncate">
                    {entry.summary || '—'}
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] flex flex-wrap items-center justify-between gap-3 text-xs text-[#806E70] dark:text-[#C2AEB5]">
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
                className="px-2 py-1 rounded-md border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] tabular-nums"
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
                  className="p-1 rounded border border-[#E8DCD8] dark:border-[#493740] disabled:opacity-40"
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
                  className="p-1 rounded border border-[#E8DCD8] dark:border-[#493740] disabled:opacity-40"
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
