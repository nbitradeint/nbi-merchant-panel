import { getCurrentUser } from "@/features/auth/session";
import { ProductsList } from "@/features/products/components/products-list";

export default async function AllProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ merchantId?: string }>;
}) {
  const user = await getCurrentUser();
  const isMerchant = user?.role === "merchant";

  const merchantId = isMerchant
    ? ((user as { merchant_id?: string }).merchant_id ?? "")
    : ((await searchParams).merchantId ?? "");

  if (isMerchant && !merchantId) return <p>Merchant ID not found.</p>;

  return <ProductsList merchantId={merchantId} />;
}