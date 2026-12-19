import { PageHeader } from "@/components/layout/page-header";
import { TypesManagement } from "@/features/types-management/components/types-management";

export default function TypesManagementPage() {
  return (
    <>
      <PageHeader
        title="Types Management"
        description="Organise the catalog: types, their categories and sub-categories."
      />
      <TypesManagement />
    </>
  );
}