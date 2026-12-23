"use client";

import { Eye, KeyRound, Plus, RefreshCw, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { StatusToggle } from "@/components/ui/status-toggle";
import { cn } from "@/lib/cn";
import { formatDateTime, roleLabel } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  banAdminUserThunk,
  fetchAdminUsers,
  setAdminUsersSearch,
  toggleAdminUserActiveThunk,
  unbanAdminUserThunk,
  updateAdminUserPasswordThunk,
} from "../slice";
import type { AdminUser } from "../types";
import { AddAdminUserDialog } from "./add-admin-user-dialog";
import { BanDialog } from "./ban-dialog";
import { PasswordDialog } from "./password-dialog";
import { StatusBadge } from "./status-badge";
import { ViewDialog } from "./view-dialog";

const dash = <span className="text-muted">-</span>;

export function AdminUsersList() {


  
  const dispatch = useAppDispatch();
  const {
    items: users,
    initialized,
    loading,
    error,
    search: query,
  } = useAppSelector((s) => s.adminUsers);

  useEffect(() => {
    if (!initialized && !loading) {
      void dispatch(fetchAdminUsers());
    }
  }, [dispatch, initialized, loading]);

  const [adding, setAdding] = useState(false);
  const [banning, setBanning] = useState<AdminUser | null>(null);
  const [passwordFor, setPasswordFor] = useState<AdminUser | null>(null);
  const [viewing, setViewing] = useState<AdminUser | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.id, u.name, u.username, u.email ?? "", u.phone, u.altPhone ?? "", roleLabel(u.role)].some(
        (v) => v.toLowerCase().includes(q)
      )
    );
  }, [users, query]);


  
  const serial = useMemo(() => new Map(filtered.map((u, i) => [u.id, i + 1])), [filtered]);

  const toggleActive = async (u: AdminUser, isActive: boolean) => {
    try {
      await dispatch(toggleAdminUserActiveThunk({ id: u.id, isActive })).unwrap();
      toast.success(`${u.name} ${isActive ? "activated" : "deactivated"}`);
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to update status");
    }
  };

  const ban = async (id: string, reason: string) => {
    try {
      await dispatch(banAdminUserThunk({ id, reason })).unwrap();
      setBanning(null);
      toast.success("User banned");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to ban user");
    }
  };

  const unban = async (u: AdminUser) => {
    try {
      await dispatch(unbanAdminUserThunk(u.id)).unwrap();
      toast.success(`${u.name} unbanned`);
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to unban user");
    }
  };

  const savePassword = async (id: string, password: string) => {
    try {
      await dispatch(updateAdminUserPasswordThunk({ id, password })).unwrap();
      setPasswordFor(null);
      toast.success("Password updated");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to update password");
    }
  };

  const identity = (u: AdminUser) => (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={u.name} />
      <div className="min-w-0">
        <p className="truncate font-medium text-ink">{u.name}</p>
        <p className="truncate text-xs text-muted">@{u.username}</p>
      </div>
    </div>
  );

  const statusControl = (u: AdminUser) =>
    u.isBanned ? (
      <span title={u.bannedReason ?? undefined}>
        <StatusBadge user={u} />
      </span>
    ) : (
      <StatusToggle
        checked={u.isActive}
        disabled={u.role === "super_admin"}
        itemName={u.name}
        showLabel
        showToast={false}
        onToggle={(isActive) => toggleActive(u, isActive)}
      />
    );

  const passwordButton = (u: AdminUser) => (
    <Button size="sm" variant="secondary" onClick={() => setPasswordFor(u)}>
      <KeyRound size={14} /> Update
    </Button>
  );

  const viewButton = (u: AdminUser) => (
    <Button size="sm" variant="secondary" onClick={() => setViewing(u)}>
      <Eye size={14} /> View
    </Button>
  );

  const banButton = (u: AdminUser) => {
    if (u.role === "super_admin") return dash;
    return u.isBanned ? (
      <Button size="sm" variant="secondary" onClick={() => void unban(u)}>
        Unban
      </Button>
    ) : (
      <Button size="sm" variant="danger-soft" onClick={() => setBanning(u)}>
        Ban
      </Button>
    );
  };

  const columns: Column<AdminUser>[] = [
    { header: "SL", cell: (u) => <span className="text-xs text-muted">{serial.get(u.id)}</span> },
    { header: "Name", cell: identity, className: "whitespace-nowrap" },
    { header: "Email", cell: (u) => u.email ?? dash, className: "text-muted" },
    {
      header: "Phone",
      cell: (u) => (
        <>
          <span className="block">{u.phone}</span>
          {u.altPhone && <span className="block text-xs">Alt: {u.altPhone}</span>}
        </>
      ),
      className: "whitespace-nowrap text-muted",
    },
    { header: "Role", cell: (u) => <Badge>{roleLabel(u.role)}</Badge>, className: "whitespace-nowrap" },
    {
      header: "Last login",
      cell: (u) => {
        if (!u.lastLogin) return "Never";
        const [date, time] = formatDateTime(u.lastLogin).split(", ");
        return (
          <>
            <span className="block">{date}</span>
            {time && <span className="block text-xs">{time}</span>}
          </>
        );
      },
      className: "whitespace-nowrap text-muted",
    },
    { header: "Status", cell: statusControl, className: "whitespace-nowrap" },
    { header: "Password", cell: passwordButton, className: "whitespace-nowrap" },
    {
      header: "Actions",
      cell: (u) => (
        <div className="flex items-center gap-2">
          {viewButton(u)}
          {banButton(u)}
        </div>
      ),
      className: "whitespace-nowrap",
    },
  ];

  return (
    <>
      <PageHeader
        title="Admin Users"
        description="Employees who can sign in to this panel."
        action={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <Input
                type="search"
                aria-label="Search admin users"
                placeholder="Search name, phone, email…"
                value={query}
                onChange={(e) => dispatch(setAdminUsersSearch(e.target.value))}
                className="pl-9"
              />
            </div>
            <Button
              variant="secondary"
              disabled={loading}
              onClick={() => void dispatch(fetchAdminUsers())}
            >
              <RefreshCw size={16} className={cn(loading && "animate-spin")} /> Refresh
            </Button>
            <Button size="lg" onClick={() => setAdding(true)}>
              <Plus size={16} /> Add admin user
            </Button>
          </div>
        }
      />

      {loading && !initialized ? (
        <div className="space-y-3 rounded-xl border border-line bg-surface p-6">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-lg bg-hover" />
          ))}
        </div>
      ) : error && users.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface px-6 py-10 text-center">
          <p className="mb-3 text-sm text-red-600">{error}</p>
          <Button size="sm" variant="secondary" onClick={() => void dispatch(fetchAdminUsers())}>
            Try Again
          </Button>
        </div>
      ) : (
        <>
          <DataTable
            rows={filtered}
            columns={columns}
            rowKey={(u) => u.id}
            emptyMessage="No admin users match your search."
            renderCard={(u) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  {identity(u)}
                  {statusControl(u)}
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted">SL</dt>
                  <dd className="text-ink">{serial.get(u.id)}</dd>
                  <dt className="text-muted">Role</dt>
                  <dd className="text-ink">{roleLabel(u.role)}</dd>
                  <dt className="text-muted">Phone</dt>
                  <dd className="text-ink">{u.phone}</dd>
                  <dt className="text-muted">Alt phone</dt>
                  <dd className="text-ink">{u.altPhone ?? "-"}</dd>
                  <dt className="text-muted">Email</dt>
                  <dd className="break-all text-ink">{u.email ?? "-"}</dd>
                  <dt className="text-muted">Last login</dt>
                  <dd className="text-ink">{u.lastLogin ? formatDateTime(u.lastLogin) : "Never"}</dd>
                  {u.isBanned && (
                    <>
                      <dt className="text-muted">Ban reason</dt>
                      <dd className="text-ink">{u.bannedReason}</dd>
                    </>
                  )}
                </dl>
                <div className="flex items-center gap-2 border-t border-line pt-3 *:flex-1">
                  {viewButton(u)}
                  {passwordButton(u)}
                  {banButton(u)}
                </div>
              </div>
            )}
          />

          <p className="mt-3 text-sm text-muted">
            Showing {filtered.length} of {users.length} users
          </p>
        </>
      )}

      <ViewDialog user={viewing} onClose={() => setViewing(null)} />
      <AddAdminUserDialog
        open={adding}
        onClose={() => setAdding(false)}
        existing={users}
        onCreated={(user) => {
          setAdding(false);
          toast.success(`${user.name} was added`);
        }}
      />
      <PasswordDialog user={passwordFor} onClose={() => setPasswordFor(null)} onSave={savePassword} />
      <BanDialog user={banning} onClose={() => setBanning(null)} onConfirm={ban} />
    </>
  );
}