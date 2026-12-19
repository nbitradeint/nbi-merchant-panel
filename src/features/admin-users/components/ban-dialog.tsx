"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { AdminUser } from "../types";

type Props = {
  user: AdminUser | null; // null = closed
  onClose: () => void;
  onConfirm: (id: string, reason: string) => void;
};

export function BanDialog({ user, onClose, onConfirm }: Props) {
  return (
    <Modal
      open={!!user}
      onClose={onClose}
      title="Ban admin user"
      description={user ? `${user.name} will no longer be able to sign in.` : undefined}
    >
      {user && <BanForm user={user} onClose={onClose} onConfirm={onConfirm} />}
    </Modal>
  );
}

function BanForm({ user, onClose, onConfirm }: { user: AdminUser } & Omit<Props, "user">) {
  const [reason, setReason] = useState("");
  const valid = reason.trim().length >= 3;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onConfirm(user.id, reason.trim());
      }}
      className="space-y-4"
    >
      <div className="space-y-1.5">
        <label htmlFor="ban-reason" className="block text-sm font-medium text-ink">
          Reason
        </label>
        <textarea
          id="ban-reason"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink transition-colors hover:border-muted/50 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
        />
        <p className="text-xs text-muted">Required, at least 3 characters. It is saved with the ban.</p>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="danger" disabled={!valid}>
          Ban user
        </Button>
      </div>
    </form>
  );
}