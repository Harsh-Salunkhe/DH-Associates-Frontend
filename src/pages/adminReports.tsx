import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getTeamMonthlyReport } from "../lib/api";
import { monthLabel, currentMonth } from "../lib/status";
import StatTile from "../components/StatTile";

export default function AdminReports() {
  const [mode, setMode] = useState<"month" | "all">("month");
  const [month, setMonth] = useState(currentMonth());
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const period = mode === "all" ? "all" : month;

  useEffect(() => {
    setLoading(true);
    setError("");
    getTeamMonthlyReport(period)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load report"))
      .finally(() => setLoading(false));
  }, [period]);

  const t = data?.totals;
  const tabClass = (active: boolean) =>
    `px-4 py-2 text-sm font-semibold ${active ? "bg-[#B8932E] text-white" : "bg-white text-neutral-700"}`;

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-12">
      <Link to="/dashboard" className="text-sm text-neutral-500 hover:text-[#B8932E]">
        ← Back to dashboard
      </Link>

      <div className="flex justify-between items-end mt-4 mb-8 gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-[#1A1A1A]">Team report</h1>
          <p className="text-neutral-600 mt-1">
            {mode === "all" ? "All time" : monthLabel(`${month}-01T00:00:00.000Z`)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-lg border border-neutral-300 overflow-hidden">
            <button onClick={() => setMode("month")} className={tabClass(mode === "month")}>
              Monthly
            </button>
            <button onClick={() => setMode("all")} className={tabClass(mode === "all")}>
              Complete report
            </button>
          </div>
          {mode === "month" && (
            <input
              type="month"
              value={month}
              onChange={(e) => e.target.value && setMonth(e.target.value)}
              className="px-3 py-2 rounded-lg border border-neutral-300 text-sm"
            />
          )}
        </div>
      </div>

      {loading && <p className="text-neutral-500">Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && t && (
        <>
          <p className="text-sm font-semibold text-neutral-700 mb-2">Whole firm</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
            <StatTile label="Completed" value={t.completed} />
            <StatTile label="On time" value={t.onTime} tone="green" />
            <StatTile label="Late" value={t.late} tone="red" />
            <StatTile label="Pending" value={t.pending} tone="amber" />
            <StatTile label="Overdue" value={t.overdue} tone="red" />
          </div>

          <p className="text-sm font-semibold text-neutral-700 mb-2">By employee</p>
          <div className="bg-white rounded-xl border border-neutral-200 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 text-xs text-neutral-500 uppercase">
                <tr>
                  <th className="p-3 text-left">Employee</th>
                  <th className="p-3 text-right">Completed</th>
                  <th className="p-3 text-right">On time</th>
                  <th className="p-3 text-right">Late</th>
                  <th className="p-3 text-right">Pending</th>
                  <th className="p-3 text-right">Overdue</th>
                  <th className="p-3 text-right">On-time rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {data.employees.map((e: any) => {
                  const withDeadline = e.onTime + e.late;
                  const rate = withDeadline > 0 ? `${Math.round((e.onTime / withDeadline) * 100)}%` : "—";
                  return (
                    <tr key={e.employeeId}>
                      <td className="p-3">
                        <Link
                          to={`/admin/reports/employees/${e.employeeId}?month=${period}`}
                          className="font-semibold text-[#1A1A1A] hover:text-[#B8932E]"
                        >
                          {e.name}
                        </Link>
                        {e.status !== "ACTIVE" && <span className="ml-2 text-xs text-neutral-400">(inactive)</span>}
                      </td>
                      <td className="p-3 text-right">{e.completed}</td>
                      <td className="p-3 text-right text-green-700">{e.onTime}</td>
                      <td className="p-3 text-right text-red-600">{e.late}</td>
                      <td className="p-3 text-right text-amber-700">{e.pending}</td>
                      <td className="p-3 text-right text-red-600">{e.overdue}</td>
                      <td className="p-3 text-right font-semibold">{rate}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}