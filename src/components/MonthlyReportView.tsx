import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { downloadAcknowledgement } from "../lib/api";
import { STATUS_STYLES, dueInfo, monthLabel, currentMonth } from "../lib/status";
import StatTile from "./StatTile";

type Props = {
  heading: string;
  load: (month: string) => Promise<any>;
  showClient: boolean;
};

type Filter = "all" | "completed" | "onTime" | "late" | "pending" | "overdue";

const FILTER_LABELS: Record<Filter, string> = {
  all: "All services",
  completed: "Completed",
  onTime: "Completed on time",
  late: "Completed late",
  pending: "Pending",
  overdue: "Overdue",
};

function matches(r: any, f: Filter) {
  if (f === "all") return true;
  if (f === "completed") return r.status === "COMPLETED";
  if (f === "overdue") return r.overdue;
  return r.bucket === f;
}

export default function MonthlyReportView({ heading, load, showClient }: Props) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initial = searchParams.get("month");

  const [mode, setMode] = useState<"month" | "all">(initial === "all" ? "all" : "month");
  const [month, setMonth] = useState(initial && initial !== "all" ? initial : currentMonth());
  const [filter, setFilter] = useState<Filter>("all");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    setFilter("all");
    load(mode === "all" ? "all" : month)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load report"))
      .finally(() => setLoading(false));
  }, [month, mode]);

  function toggle(f: Filter) {
    setFilter((current) => (current === f ? "all" : f));
  }

  const s = data?.summary;
  const shown = data ? data.requests.filter((r: any) => matches(r, filter)) : [];
  const periodText = mode === "all" ? "All time" : monthLabel(`${month}-01T00:00:00.000Z`);

  const tabClass = (active: boolean) =>
    `px-4 py-2 text-sm font-semibold ${active ? "bg-[#B8932E] text-white" : "bg-white text-neutral-700"}`;

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-12">
      <button onClick={() => navigate(-1)} className="text-sm text-neutral-500 hover:text-[#B8932E]">
        ← Back
      </button>

      <div className="flex justify-between items-end mt-4 mb-8 gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-[#1A1A1A]">{heading}</h1>
          <p className="text-neutral-600 mt-1">
            {data?.title && `${data.title} · `}
            {periodText}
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

      {!loading && !error && s && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-8">
            <StatTile label="All" value={data.requests.length} active={filter === "all"} onClick={() => setFilter("all")} />
            <StatTile label="Completed" value={s.completed} active={filter === "completed"} onClick={() => toggle("completed")} />
            <StatTile label="On time" value={s.onTime} tone="green" active={filter === "onTime"} onClick={() => toggle("onTime")} />
            <StatTile label="Late" value={s.late} tone="red" active={filter === "late"} onClick={() => toggle("late")} />
            <StatTile label="Pending" value={s.pending} tone="amber" active={filter === "pending"} onClick={() => toggle("pending")} />
            <StatTile label="Overdue" value={s.overdue} tone="red" active={filter === "overdue"} onClick={() => toggle("overdue")} />
          </div>

          <h2 className="font-bold text-[#1A1A1A] mb-3">
            {FILTER_LABELS[filter]} · {periodText} ({shown.length})
          </h2>
          {shown.length === 0 ? (
            <p className="text-sm text-neutral-500">Nothing to show.</p>
          ) : (
            groupByAct(shown).map(([actName, items]) => (
              <ActGroup key={actName} actName={actName} items={items} showClient={showClient} />
            ))
          )}
        </>
      )}
    </div>
  );
}

function groupByAct(requests: any[]): [string, any[]][] {
  const groups: Record<string, any[]> = {};
  for (const r of requests) {
    const act = r.service?.act?.name ?? "Other";
    if (!groups[act]) groups[act] = [];
    groups[act].push(r);
  }
  return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
}

function ActGroup({ actName, items, showClient }: { actName: string; items: any[]; showClient: boolean }) {
  return (
    <div className="mb-6">
      <p className="text-sm font-bold text-[#1A1A1A] mb-2">
        {actName} <span className="font-normal text-neutral-500">({items.length})</span>
      </p>
      <div className="bg-white rounded-xl border border-neutral-200 divide-y divide-neutral-100">
        {items.map((r) => {
          const due = dueInfo(r.dueDate, r.status, r.completedAt);
          return (
            <div key={r.id} className="p-4 flex justify-between items-center gap-4">
              <div>
                <p className="text-sm font-semibold text-[#1A1A1A]">
                  {r.service?.name}
                  {r.periodStart && (
                    <span className="text-[#B8932E] font-normal"> · ↻ {monthLabel(r.periodStart)}</span>
                  )}
                </p>
                {showClient && <p className="text-xs text-neutral-500 mt-0.5">{r.client?.name}</p>}
                {r.handledBy && (
                  <p className="text-xs text-neutral-400 mt-0.5">Completed by {r.handledBy.user?.name}</p>
                )}
                {due && <p className={`text-xs mt-0.5 ${due.className}`}>{due.label}</p>}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${STATUS_STYLES[r.status]?.className}`}>
                  {STATUS_STYLES[r.status]?.label}
                </span>
                {r.acknowledgement && (
                  <button
                    onClick={() => downloadAcknowledgement(r.id, r.acknowledgement.fileName)}
                    className="text-xs font-semibold text-[#B8932E] hover:underline"
                  >
                    ↓ Ack
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}