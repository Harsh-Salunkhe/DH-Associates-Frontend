import { useParams } from "react-router-dom";
import MonthlyReportView from "../components/MonthlyReportView";
import { getClientReportForAdmin } from "../lib/api";

export default function AdminClientReport() {
  const { id } = useParams();
  return (
    <MonthlyReportView
      heading="Client monthly report"
      load={(month) => getClientReportForAdmin(id!, month)}
      showClient={false}
    />
  );
}