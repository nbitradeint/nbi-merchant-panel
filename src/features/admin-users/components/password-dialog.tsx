"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { generatePassword, isStrongPassword } from "../password";
import { updatePasswordSchema, type UpdatePasswordInput } from "../schema";
import type { AdminUser } from "../types";
import { PasswordField } from "./password-field";

type Props = {
  user: AdminUser | null; // null = closed
  onClose: () => void;
  onSave: (id: string, password: string) => Promise<void>;
};

export function PasswordDialog({ user, onClose, onSave }: Props) {
  return (
    <Modal
      open={!!user}
      onClose={onClose}
      title="Update password"
      description={user ? `Set a new password for ${user.name}.` : undefined}
    >
      {user && <PasswordForm user={user} onSave={onSave} />}
    </Modal>
  );
}

function PasswordForm({ user, onSave }: { user: AdminUser; onSave: Props["onSave"] }) {
  const [visible, setVisible] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm<UpdatePasswordInput>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: { password: "" },
  });

  const value = useWatch({ control, name: "password" });

  return (
    <form onSubmit={handleSubmit(async (values) => onSave(user.id, values.password))} noValidate className="space-y-4">
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <PasswordField
            id="new-password"
            label="New password"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
            visible={visible}
            onToggleVisible={() => setVisible((v) => !v)}
          />
        )}
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
        {/* Optional helper, placed beside the main button */}
        <Button
          variant="secondary"
          onClick={() => {
            setValue("password", generatePassword(), { shouldValidate: true, shouldDirty: true });
            setVisible(true); // show it, so it can be copied
          }}
        >
          <RefreshCw size={16} /> Auto-generate
        </Button>
        <Button type="submit" disabled={!isStrongPassword(value) || isSubmitting}>
          {isSubmitting ? "Updating..." : "Update password"}
        </Button>
      </div>
    </form>
  );
}