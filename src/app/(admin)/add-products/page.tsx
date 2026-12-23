import { getCurrentUser } from "@/features/auth/session";
import { AddProductsContent } from "./add-products-content";

export default async function AddProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ merchantId?: string }>;
}) {
  const user = await getCurrentUser();

  const isMerchant = user?.role === "merchant";
  const merchantId = isMerchant
    ? ((user as { merchant_id?: string } | null)?.merchant_id ?? "")
    : (await searchParams).merchantId ?? "";

  return <AddProductsContent merchantId={merchantId} isMerchant={isMerchant} />;
}