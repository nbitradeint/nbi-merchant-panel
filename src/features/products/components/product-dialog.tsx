"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { useAppDispatch } from "@/store/hooks";
import { updateProductThunk } from "../slice";
import type { IProduct, ProductSubmitPayload } from "../types";
import { ProductForm } from "./product-form";

export function ProductDialog({
  product,
  onClose,
}: {
  product: IProduct | null;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async (payload: ProductSubmitPayload) => {
    if (!product?._id) return;
    setIsSubmitting(true);
    try {
      await dispatch(updateProductThunk({ id: product._id, payload })).unwrap();
      toast.success(`${payload.product_title} updated`);
      onClose();
    } catch (err) {
      throw err instanceof Error
        ? err
        : new Error(typeof err === "string" ? err : "Failed to update product");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      size="xl"
      title={product ? `Edit Product — ${product.product_title}` : "Edit Product"}
    >
      {product && (
        <ProductForm
          key={product._id}
          initialProduct={product}
          isSubmitting={isSubmitting}
          submitLabel="Save Changes"
          onCancel={onClose}
          onSubmit={handleSave}
        />
      )}
    </Modal>
  );
}