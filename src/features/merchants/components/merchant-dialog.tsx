"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { updateMerchant } from "../api";
import type { IMerchant, MerchantSubmitPayload } from "../types";
import { MerchantForm } from "./merchant-form";

type Props = {
  open: boolean;
  merchant: IMerchant | null;
  onClose: () => void;
  onSuccess: (saved: IMerchant) => void;
};

export function MerchantDialog({ open, merchant, onClose, onSuccess }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (payload: MerchantSubmitPayload) => {
    if (!merchant?._id) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      // const updated = await updateMerchant(merchant._id, payload);
      // toast.success(`${updated.shop_name || payload.shop_name} updated successfully`);
      // onSuccess({ ...merchant, ...payload, ...updated });
      // onClose();
      const updated = await updateMerchant(merchant._id, payload);
      toast.success(`${updated.shop_name || payload.shop_name} updated successfully`);
      const {
        shop_doc_files: _docs,
        shop_banner_web_file: _web,
        shop_banner_app_file: _app,
        ...serializablePayload
      } = payload;
      onSuccess({ ...merchant, ...serializablePayload, ...updated });
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update merchant.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={merchant ? `Edit Merchant — ${merchant.shop_name}` : "Edit Merchant"}
      description="Update merchant owner info on the left or store info and banners on the right."
    >
      <div className="space-y-4">
        {errorMessage && (
          <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
            {errorMessage}
          </p>
        )}

        {merchant && (
          <MerchantForm
            key={merchant._id}
            initialMerchant={merchant}
            isSubmitting={isSubmitting}
            submitLabel="Save Changes"
            onCancel={onClose}
            onSubmit={handleSubmit}
          />
        )}
      </div>
    </Modal>
  );
}