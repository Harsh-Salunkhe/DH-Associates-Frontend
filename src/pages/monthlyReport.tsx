import MonthlyReportView from "../components/MonthlyReportView";
import { getMyMonthlyReport, getEmployeeMonthlyReport } from "../lib/api";

export default function MonthlyReport() {
  const isClient = JSON.parse(localStorage.getItem("user") || "{}").role === "CLIENT";
  return (
    <MonthlyReportView
      heading="Monthly report"
      load={isClient ? getMyMonthlyReport : getEmployeeMonthlyReport}
      showClient={!isClient}
    />
  );
}