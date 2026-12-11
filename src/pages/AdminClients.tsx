import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import RequestCard from "../components/requestCard";
import { getClient, getServices, addServicesToClient } from "../lib/api";

export default function AdminClient() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [acts, setActs] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [adding, setAdding] = useState(false);
  const [dueDate, setDueDate] = useState("");

  async function loadData() {
    try {
      const [c, a] = await Promise.all([getClient(id!), getServices()]);
      setClient(c);
      setActs(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [id]);

    function toggleService(sid: string) {
    setSelected((prev) => (prev.includes(sid) ? prev.filter((x) => x !== sid) : [...prev, sid]));
  }

  async function handleAdd() {
    if (selected.length === 0) {
      alert("Select at least one service");
      return;
    }
    setAdding(true);
    try {
      await addServicesToClient(id!, selected, notes, dueDate);
      setSelected([]);
      setNotes("");
      setDueDate("");
      setShowForm(false);
      await loadData();

    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add services");
    } finally {
      setAdding(false);
    }
  }
  if (loading) return <p className="p-12 text-neutral-500">Loading...</p>;
  if (error || !client) return <p className="p-12 text-red-600">{error || "Client not found"}</p>;

  const requests = client.user?.serviceRequests ?? [];
  const openCount = requests.filter((r: any) => r.status !== "COMPLETED").length;
  const openServiceIds = requests.filter((r: any) => r.status !== "COMPLETED").map((r: any) => r.serviceId);

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-12">
      <button onClick={() => navigate(-1)} className="text-sm text-neutral-500 hover:text-[#B8932E]">
        ← Back
      </button>

      <div className="mt-4 mb-6">
        <h1 className="text-3xl font-bold text-[#1A1A1A]">{client.companyName || client.user?.name}</h1>
        <p className="text-neutral-600 mt-1">
          {client.user?.email}
          {client.phone && ` · ${client.phone}`}
        </p>
      </div>

      {/* Who is handling this client */}
      <div className="mb-8">
        <p className="text-sm font-semibold text-neutral-700 mb-2">Handled by</p>
        {client.assignments.length === 0 ? (
          <p className="text-sm text-amber-700">No employee assigned. Assign one from an employee's page.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {client.assignments.map((a: any) => (
              <Link
                key={a.employee.id}
                to={`/admin/employees/${a.employee.id}`}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-neutral-300 text-neutral-700 hover:border-[#B8932E] hover:text-[#B8932E]"
              >
                {a.employee.user?.name}
              </Link>
            ))}
          </div>
        )}
      </div>
            {/* Add agreed services */}
      <div className="mb-8">
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 rounded-lg bg-[#B8932E] text-white text-sm font-semibold hover:bg-[#C9A94A]"
          >
            + Add services
          </button>
        ) : (
          <div className="bg-white rounded-xl border border-neutral-200 p-5">
            <h2 className="font-bold text-[#1A1A1A] mb-3">Add services agreed in the meeting</h2>
            <div className="max-h-80 overflow-y-auto border border-neutral-200 rounded-lg p-4 space-y-5 mb-3">
              {acts.map((act) => (
                <div key={act.id}>
                  <p className="text-sm font-bold text-[#1A1A1A] mb-2">{act.name}</p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {act.services.map((s: any) => {
                      const alreadyOpen = openServiceIds.includes(s.id);
                      return (
                        <label
                          key={s.id}
                          className={`flex items-center gap-2 text-sm ${
                            alreadyOpen ? "text-neutral-400" : "text-neutral-700 cursor-pointer"
                          }`}
                        >
                          <input
                            type="checkbox"
                            disabled={alreadyOpen}
                            checked={selected.includes(s.id)}
                            onChange={() => toggleService(s.id)}
                            className="accent-[#B8932E]"
                          />
                          {s.name}
                          {alreadyOpen && <span className="text-xs">(in progress)</span>}
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-neutral-500 mb-3">{selected.length} service(s) selected</p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes from the meeting (visible to the client)"
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm mb-3 focus:outline-none focus:border-[#B8932E]"
            />
                        <label className="block text-sm font-semibold text-neutral-700 mb-3">
              Deadline
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="ml-3 px-3 py-1.5 rounded-lg border border-neutral-300 text-sm"
              />
            </label>
            <div className="flex gap-3">
              <button
                onClick={handleAdd}
                disabled={adding || selected.length === 0}
                className="px-5 py-2 rounded-lg bg-[#B8932E] text-white text-sm font-semibold hover:bg-[#C9A94A] disabled:opacity-50"
              >
                {adding ? "Adding..." : "Add to client"}
              </button>
              <button
                onClick={() => {
                  setShowForm(false);
                  setSelected([]);
                }}
                className="px-5 py-2 rounded-lg border border-neutral-300 text-sm font-semibold text-neutral-700"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Requests */}
      <h2 className="font-bold text-[#1A1A1A] mb-3">
        Requests ({requests.length}) · {openCount} open
      </h2>
      {requests.length === 0 ? (
        <p className="text-neutral-500">No services added for this client yet.</p>
      ) : (
        <div className="space-y-3">
          {requests.map((req: any) => (
            <RequestCard key={req.id} req={req} onChange={loadData} showClient={false} />
          ))}
        </div>
      )}
    </div>
  );
}