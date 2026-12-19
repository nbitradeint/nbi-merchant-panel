"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { formatDateTime, roleLabel } from "@/lib/format";
import type { AdminUser } from "../types";
import { StatusBadge } from "./status-badge";

type Props = {
  user: AdminUser | null; // null = closed
  onClose: () => void;
};

// Read-only details. The table shows a serial number; the real ID is shown here.
export function ViewDialog({ user, onClose }: Props) {
  return (
    <Modal
      open={!!user}
      onClose={onClose}
      title="Admin user details"
      description={user ? `${user.name} (@${user.username})` : undefined}
    >
      {user && <Details user={user} onClose={onClose} />}
    </Modal>
  );
}

function Details({ user, onClose }: { user: AdminUser; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(user.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  const row = (label: string, value: React.ReactNode) => (
    <div className="grid grid-cols-[7rem_1fr] gap-x-3 py-2.5 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-ink">{value}</dd>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-line bg-slate-50 p-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">User ID</p>
        <div className="mt-1.5 flex items-start gap-2">
          <p className="min-w-0 flex-1 break-all font-mono text-sm text-ink">{user.id}</p>
          <Button size="sm" variant="secondary" onClick={copyId} aria-label="Copy user ID">
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </Button>
        </div>
      </div>

      <dl className="divide-y divide-line">
        {row("Name", user.name)}
        {row("Username", `@${user.username}`)}
        {row("Role", roleLabel(user.role))}
        {row("Phone", user.phone)}
        {row("Alt phone", user.altPhone ?? "-")}
        {row("Email", user.email ?? "-")}
        {row("Status", <StatusBadge user={user} />)}
        {row("Last login", user.lastLogin ? formatDateTime(user.lastLogin) : "Never")}
        {user.isBanned && row("Ban reason", user.bannedReason ?? "-")}
      </dl>

      <div className="flex justify-end">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
}
