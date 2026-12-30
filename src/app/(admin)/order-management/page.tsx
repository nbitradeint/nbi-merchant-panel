import { getCurrentUser } from "@/features/auth/session";
import { OrdersList } from "./orders-list";

export default async function OrderManagementPage({
  searchParams,
}: {
   searchParams: Promise<{ merchantId?: string }>;
}) {
   const user = await getCurrentUser();
   console.log("Current user:", user); // Debugging line
  const isMerchant = user?.role === "merchant";

  const merchantId = isMerchant
    ? ((user as { merchant_id?: string }).merchant_id ?? "")
    : ((await searchParams).merchantId ?? "");

  if (isMerchant && !merchantId) return <p>Merchant ID not found.</p>;

  return <OrdersList  merchantId={merchantId} />;
}