import { Badge } from "@/components/ui/badge";
import { getStatus } from "../status";
import type { AdminUser } from "../types";

const STATUS = {
  active: { variant: "success", label: "Active" },
  inactive: { variant: "warning", label: "Inactive" },
  banned: { variant: "danger", label: "Banned" },
} as const;

export function StatusBadge({ user }: { user: AdminUser }) {
  const { variant, label } = STATUS[getStatus(user)];
  return <Badge variant={variant}>{label}</Badge>;
}