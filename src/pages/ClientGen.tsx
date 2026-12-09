import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getClients, getEmployees, createClient } from "../lib/api";

const emptyForm = { name: "", email: "", password: "", companyName: "", phone: "" };

export default function AdminClients() {
  const [clients, setClients] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [onlyUnassigned, setOnlyUnassigned] = useState(false);

  const [form, setForm] = useState(emptyForm);
  const [employeeIds, setEmployeeIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    try {
      const [c, e] = await Promise.all([getClients(), getEmployees()]);
      setClients(c);
      setEmployees(e);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function toggleEmployee(id: string) {
    setEmployeeIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleCreate() {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      alert("Contact name, email and password are required");
      return;
    }
    setSubmitting(true);
    try {
      await createClient({ ...form, employeeIds });
      setForm(emptyForm);
      setEmployeeIds([]);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create client");
    } finally {
      setSubmitting(false);
    }
  }

  const activeEmployees = employees.filter((e) => e.status === "ACTIVE");
  const unassignedCount = clients.filter((c) => c.assignments.length === 0).length;
  const shown = onlyUnassigned ? clients.filter((c) => c.assignments.length === 0) : clients;

  const inputClass =
    "px-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-[#B8932E]";

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-12">
      <Link to="/dashboard" className="text-sm text-neutral-500 hover:text-[#B8932E]">
        ← Back to dashboard
      </Link>
      <h1 className="text-3xl font-bold text-[#1A1A1A] mt-4 mb-8">Clients</h1>

      {/* Create client */}
      <div className="bg-white rounded-xl border border-neutral-200 p-6 mb-8">
        <h2 className="font-bold text-[#1A1A1A] mb-4">Add New Client</h2>
        <div className="grid md:grid-cols-2 gap-3 mb-4">
          <input placeholder="Company name" value={form.companyName}
            onChange={(e) => updateField("companyName", e.target.value)} className={inputClass} />
          <input placeholder="Contact person name *" value={form.name}
            onChange={(e) => updateField("name", e.target.value)} className={inputClass} />
          <input placeholder="Login email *" type="email" value={form.email}
            onChange={(e) => updateField("email", e.target.value)} className={inputClass} />
          <input placeholder="Temporary password *" value={form.password}
            onChange={(e) => updateField("password", e.target.value)} className={inputClass} />
          <input placeholder="Phone" value={form.phone}
            onChange={(e) => updateField("phone", e.target.value)} className={inputClass} />
        </div>

        {activeEmployees.length > 0 && (
          <div className="mb-4">
            <p className="text-sm font-semibold text-neutral-700 mb-2">Assign employees (optional)</p>
            <div className="flex flex-wrap gap-3">
              {activeEmployees.map((emp) => (
                <label key={emp.id} className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={employeeIds.includes(emp.id)}
                    onChange={() => toggleEmployee(emp.id)}
                    className="accent-[#B8932E]"
                  />
                  {emp.user?.name}
                </label>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={handleCreate}
          disabled={submitting}
          className="px-5 py-2.5 rounded-lg bg-[#B8932E] text-white font-semibold text-sm hover:bg-[#C9A94A] disabled:opacity-60"
        >
          {submitting ? "Adding..." : "Add Client"}
        </button>
      </div>

      {/* Client list */}
      <div className="flex justify-between items-center mb-3">
        <h2 className="font-bold text-[#1A1A1A]">All clients ({clients.length})</h2>
        <label className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyUnassigned}
            onChange={(e) => setOnlyUnassigned(e.target.checked)}
            className="accent-[#B8932E]"
          />
          Only unassigned ({unassignedCount})
        </label>
      </div>

      {loading && <p className="text-neutral-500">Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        shown.length === 0 ? (
          <p className="text-neutral-500">No clients to show.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shown.map((c) => (
              <Link
                key={c.id}
                to={`/admin/clients/${c.id}`}
                className="block bg-white rounded-xl border border-neutral-200 p-5 hover:border-[#B8932E] transition-colors"
              >
                <h3 className="font-bold text-[#1A1A1A]">{c.companyName || c.user?.name}</h3>
                <p className="text-sm text-neutral-500 mt-1">{c.user?.email}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.assignments.length === 0 ? (
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700">
                      Unassigned
                    </span>
                  ) : (
                    c.assignments.map((a: any) => (
                      <span key={a.employee.id} className="text-xs px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-600">
                        {a.employee.user?.name}
                      </span>
                    ))
                  )}
                </div>
              </Link>
            ))}
          </div>
        )
      )}
    </div>
  );
}