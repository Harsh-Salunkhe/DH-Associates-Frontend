import { useParams } from "react-router-dom";
import MonthlyReportView from "../components/MonthlyReportView";
import { getEmployeeReportForAdmin } from "../lib/api";

export default function AdminEmployeeReport() {
  const { id } = useParams();
  return (
    <MonthlyReportView
      heading="Employee monthly report"
      load={(month) => getEmployeeReportForAdmin(id!, month)}
      showClient={true}
    />
  );
}