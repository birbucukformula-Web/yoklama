import { DepartmentAccessGuard } from "@/src/components/layout/department-access-guard";
import { DepartmentWorkspaceView } from "@/src/features/department/components/department-workspace-view";

export default function DepartmentPage() {
  return (
    <DepartmentAccessGuard>
      <DepartmentWorkspaceView />
    </DepartmentAccessGuard>
  );
}
