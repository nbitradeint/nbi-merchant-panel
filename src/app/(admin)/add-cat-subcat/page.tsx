import { getCurrentUser } from "@/features/auth/session";
import { MerchantCatalogManager } from "@/features/merchants/components/merchant-catalog-manager";

export default async function AddCategorySubCategoryPage({
  searchParams,
}: {
  searchParams: Promise<{ merchantId?: string }>;
}) {
  const user = await getCurrentUser();

  const isMerchant = user?.role === "merchant";
  const merchantId = isMerchant
    ? ((user as { merchant_id?: string }).merchant_id ?? "")
    : ((await searchParams).merchantId ?? "");

  return (
    <MerchantCatalogManager merchantId={merchantId} />
  );
}