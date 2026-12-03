import { Suspense } from "react";
import {
  MonthlyReportsContent,
  MonthlyReportsView,
} from "@/src/features/captain/reports/components/monthly-reports-view";

export default function CaptainReportsPage() {
  return (
    <Suspense fallback={<MonthlyReportsContent />}>
      <MonthlyReportsView />
    </Suspense>
  );
}
