"use client";

import { useState } from "react";
import { Button } from "./button";
import { Modal } from "./modal";
import { Textarea } from "./textarea";

type Target = { id: string; name: string };

type Props = {
  target: Target | null; // null = closed
  title: string;
  onClose: () => void;
  onConfirm: (id: string, reason: string) => void | Promise<void>;
};

export function BanDialog({ target, title, onClose, onConfirm }: Props) {
  return (
    <Modal
      open={!!target}
      onClose={onClose}
      title={title}
      description={target ? `${target.name} will stay blocked until you unban them.` : undefined}
    >
      {target && <BanForm target={target} onClose={onClose} onConfirm={onConfirm} />}
    </Modal>
  );
}

function BanForm({ target, onClose, onConfirm }: { target: Target } & Omit<Props, "target" | "title">) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const valid = reason.trim().length >= 3;

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!valid || busy) return;
        setBusy(true);
        try {
          await onConfirm(target.id, reason.trim());
        } finally {
          setBusy(false);
        }
      }}
      className="space-y-4"
    >
      <div className="space-y-1">
        <Textarea
          label="Reason"
          rows={3}
          maxLength={300}
          value={reason}
          onChange={(e) => {
            // Allows alphabets and spaces only, up to 300 characters:
            const clean = e.target.value.replace(/[^a-zA-Z\s]/g, "").slice(0, 300);
            setReason(clean);
          }}
          placeholder="Enter ban reason (letters and spaces, max 300 characters)..."
        />
        <p className="text-right text-xs text-muted">{reason.length} / 300</p>
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="danger" disabled={!valid || busy}>
          {busy ? "Banning..." : "Ban"}
        </Button>
      </div>
    </form>
  );
}