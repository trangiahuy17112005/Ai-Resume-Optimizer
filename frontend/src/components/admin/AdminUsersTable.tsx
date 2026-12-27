import { useState } from "react";
import type { FormEvent, ReactElement } from "react";
import { Lock, Search, Shield, ShieldOff, Unlock, Users } from "lucide-react";

import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";
import { SearchInput } from "../ui/Input";
import { AdminPagination } from "./AdminPagination";
import { cn } from "../../lib/utils";
import type {
  AdminUser,
  Pagination,
  UpdateAdminUserPayload,
} from "../../services/admin";

interface AdminUsersTableProps {
  users: AdminUser[];
  pagination: Pagination;
  loading: boolean;
  search: string;
  currentUserId: string | null;
  updatingUserId: string | null;
  onSearchChange: (search: string) => void;
  onPageChange: (page: number) => void;
  onUpdateUser: (id: string, payload: UpdateAdminUserPayload) => void;
}

export function AdminUsersTable({
  users,
  pagination,
  loading,
  search,
  currentUserId,
  updatingUserId,
  onSearchChange,
  onPageChange,
  onUpdateUser,
}: AdminUsersTableProps): ReactElement {
  const [draft, setDraft] = useState<string>(search);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onSearchChange(draft.trim());
  }

  function handleToggleRole(user: AdminUser): void {
    const payload: UpdateAdminUserPayload = {
      role: user.role === "admin" ? "user" : "admin",
    };
    onUpdateUser(user.id, payload);
  }

  function handleToggleActive(user: AdminUser): void {
    const payload: UpdateAdminUserPayload = { isActive: !user.isActive };
    onUpdateUser(user.id, payload);
  }

  return (
    <div className="space-y-4">
      <Card className="!p-0 overflow-hidden">
        <div className="flex flex-col gap-3 p-5 border-b border-[var(--border)] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-base font-semibold tracking-tight text-[var(--ink)]">
              Users
            </h3>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5 tabular">
              {pagination.total} total accounts
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2"
          >
            <SearchInput
              value={draft}
              onChange={(event): void => setDraft(event.target.value)}
              leftIcon={<Search size={15} />}
              placeholder="Search name or email..."
              aria-label="Search users"
              className="w-full sm:w-72"
            />
            <Button type="submit" variant="soft" size="md">
              Search
            </Button>
          </form>
        </div>

        {users.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={Users}
              title="No users found"
              description="Try a different search term."
              className="border-0 shadow-none bg-transparent"
            />
          </div>
        ) : (
          <div
            className={cn(
              "overflow-x-auto",
              loading && "opacity-60 pointer-events-none"
            )}
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-[var(--ink-muted)] border-b border-[var(--border)]">
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Provider</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user): ReactElement => {
                  const isSelf =
                    currentUserId != null && user.id === currentUserId;
                  const busy = updatingUserId === user.id;
                  const providers =
                    user.authProviders.length > 0
                      ? user.authProviders.join(", ")
                      : "—";
                  const initial = user.name
                    ? user.name.charAt(0).toUpperCase()
                    : "?";

                  return (
                    <tr
                      key={user.id}
                      className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)]/60 transition-colors"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="h-9 w-9 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] font-semibold flex items-center justify-center text-xs shrink-0">
                            {initial}
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-[var(--ink)] truncate flex items-center gap-1.5">
                              {user.name}
                              {isSelf && <Badge tone="ink">You</Badge>}
                            </div>
                            <div className="text-xs text-[var(--ink-muted)] truncate">
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          tone={user.role === "admin" ? "accent" : "neutral"}
                        >
                          {user.role === "admin" ? "Admin" : "User"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={user.isActive ? "success" : "danger"}>
                          {user.isActive ? "Active" : "Locked"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--ink-muted)] capitalize whitespace-nowrap">
                        {providers}
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--ink-muted)] whitespace-nowrap tabular">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isSelf || busy}
                            title={
                              isSelf
                                ? "You can't change your own role"
                                : user.role === "admin"
                                  ? "Demote to user"
                                  : "Promote to admin"
                            }
                            onClick={() => handleToggleRole(user)}
                          >
                            {user.role === "admin" ? (
                              <ShieldOff size={13} />
                            ) : (
                              <Shield size={13} />
                            )}
                            {user.role === "admin" ? "Demote" : "Promote"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isSelf || busy}
                            title={
                              isSelf
                                ? "You can't lock your own account"
                                : user.isActive
                                  ? "Lock account and revoke sessions"
                                  : "Unlock account"
                            }
                            className={cn(
                              user.isActive &&
                                "text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                            )}
                            onClick={() => handleToggleActive(user)}
                          >
                            {user.isActive ? (
                              <Lock size={13} />
                            ) : (
                              <Unlock size={13} />
                            )}
                            {user.isActive ? "Lock" : "Unlock"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {users.length > 0 && (
        <AdminPagination
          pagination={pagination}
          onPageChange={onPageChange}
          disabled={loading}
        />
      )}
    </div>
  );
}
