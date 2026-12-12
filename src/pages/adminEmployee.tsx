import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { getEmployee, getClients, assignEmployee, unassignEmployee } from "../lib/api";

export default function AdminEmployee() {
  const { id } = useParams();
  const [employee, setEmployee] = useState<any>(null);
  const [allClients, setAllClients] = useState<any[]>([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      const [emp, clients] = await Promise.all([getEmployee(id!), getClients()]);
      setEmployee(emp);
      setAllClients(clients);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [id]);

  async function handleAssign() {
    if (!selectedClient) return;
    try {
      await assignEmployee(selectedClient, id!);
      setSelectedClient("");
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to assign");
    }
  }

  async function handleUnassign(clientId: string, clientName: string) {
    if (!window.confirm(`Remove ${employee.user?.name} from ${clientName}?`)) return;
    try {
      await unassignEmployee(clientId, id!);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to remove");
    }
  }

  if (loading) return <p className="p-12 text-neutral-500">Loading...</p>;
  if (error || !employee) return <p className="p-12 text-red-600">{error || "Employee not found"}</p>;

  const assignedIds = employee.assignments.map((a: any) => a.client.id);
  const available = allClients.filter((c) => !assignedIds.includes(c.id));
  const isActive = employee.status === "ACTIVE";

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-12">
      <Link to="/dashboard" className="text-sm text-neutral-500 hover:text-[#B8932E]">
        ← Back to dashboard
      </Link>
            <Link
        to={`/admin/reports/employees/${id}`}
        className="inline-block ml-4 text-sm font-semibold px-4 py-2 rounded-lg border border-neutral-300 text-neutral-700 hover:border-[#B8932E] hover:text-[#B8932E]"
      >
        Monthly report
      </Link>

      <div className="mt-4 mb-8">
        <h1 className="text-3xl font-bold text-[#1A1A1A]">{employee.user?.name}</h1>
        <p className="text-neutral-600 mt-1">
          {employee.user?.email} · {employee.designation || "—"} · {isActive ? "Active" : "Inactive"}
        </p>
      </div>

      {/* Assign a client */}
      <div className="bg-white rounded-xl border border-neutral-200 p-5 mb-8">
        <h2 className="font-bold text-[#1A1A1A] mb-3">Assign a client</h2>
        {!isActive ? (
          <p className="text-sm text-neutral-500">This employee is inactive. Reactivate him to assign clients.</p>
        ) : available.length === 0 ? (
          <p className="text-sm text-neutral-500">All clients are already assigned to this employee.</p>
        ) : (
          <div className="flex gap-3">
            <select
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-neutral-300 text-sm bg-white"
            >
              <option value="">Select a client...</option>
              {available.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.companyName || c.user?.name}
                </option>
              ))}
            </select>
            <button
              onClick={handleAssign}
              disabled={!selectedClient}
              className="px-5 py-2 rounded-lg bg-[#B8932E] text-white font-semibold text-sm hover:bg-[#C9A94A] disabled:opacity-50"
            >
              Assign
            </button>
          </div>
        )}
      </div>

      {/* His clients */}
      <h2 className="font-bold text-[#1A1A1A] mb-3">Clients ({employee.assignments.length})</h2>
      {employee.assignments.length === 0 ? (
        <p className="text-neutral-500 mb-8">No clients assigned yet.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {employee.assignments.map((a: any) => (
            <div key={a.client.id} className="bg-white rounded-xl border border-neutral-200 p-5">
              <Link to={`/admin/clients/${a.client.id}`} className="font-bold text-[#1A1A1A] hover:text-[#B8932E]">
                {a.client.companyName || a.client.user?.name}
              </Link>
              <p className="text-sm text-neutral-500 mt-1">{a.client.user?.email}</p>
              <p className="text-xs text-neutral-400 mt-1">
                Assigned {new Date(a.assignedAt).toLocaleDateString("en-IN")}
              </p>
              <button
                onClick={() => handleUnassign(a.client.id, a.client.companyName || a.client.user?.name)}
                className="mt-3 text-xs font-semibold text-red-600 hover:underline"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Completed work */}
      <h2 className="font-bold text-[#1A1A1A] mb-3">Completed work ({employee.handledRequests.length})</h2>
      {employee.handledRequests.length === 0 ? (
        <p className="text-neutral-500">Nothing completed yet.</p>
      ) : (
        <div className="bg-white rounded-xl border border-neutral-200 divide-y divide-neutral-100">
          {employee.handledRequests.map((r: any) => (
            <div key={r.id} className="p-4 flex justify-between text-sm">
              <span className="text-[#1A1A1A]">
                {r.service?.name} <span className="text-neutral-500">· {r.client?.name}</span>
              </span>
              <span className="text-neutral-500">{new Date(r.updatedAt).toLocaleDateString("en-IN")}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}