import { useState, useEffect } from "react";
import { getServiceRequests, getMyClients, getEmployees, logout } from "../lib/api";
import RequestCard from "../components/requestCard";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [clients, setClients] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [openClientId, setOpenClientId] = useState<string | null>(null);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "ADMIN";
  async function loadData() {
    try {
      if (isAdmin) {
        setEmployees(await getEmployees());
      } else {
        const [reqs, myClients] = await Promise.all([getServiceRequests(), getMyClients()]);
        setRequests(reqs);
        setClients(myClients);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

useEffect(() => {
  loadData();
}, []);

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-12">
          <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">
            {isAdmin ? "Admin Dashboard" : "My Work"}
          </h1>
          <p className="text-neutral-600">
            {isAdmin ? "Your team and their clients" : "Requests from your assigned clients"}
          </p>
        </div>
        <div className="flex gap-3">
          {isAdmin && (
            <>
              <Link to="/admin/clients" className="text-sm font-semibold px-4 py-2 rounded-lg border border-neutral-300 text-neutral-700 hover:border-[#B8932E] hover:text-[#B8932E] transition-colors">
                Clients
              </Link>
              <Link to="/employees" className="text-sm font-semibold px-4 py-2 rounded-lg border border-neutral-300 text-neutral-700 hover:border-[#B8932E] hover:text-[#B8932E] transition-colors">
                Manage Employees
              </Link>
              <Link to="/admin/reports" className="text-sm font-semibold px-4 py-2 rounded-lg border border-neutral-300 text-neutral-700 hover:border-[#B8932E] hover:text-[#B8932E] transition-colors">
                Reports
              </Link>
            </>
          )}
          {!isAdmin && (
            <Link to="/report" className="text-sm font-semibold px-4 py-2 rounded-lg border border-neutral-300 text-neutral-700 hover:border-[#B8932E] hover:text-[#B8932E] transition-colors">
              My report
            </Link>
          )}
          <button onClick={logout} className="text-sm font-semibold px-4 py-2 rounded-lg border border-neutral-300 text-neutral-700 hover:border-[#B8932E] hover:text-[#B8932E] transition-colors">
            Log Out
          </button>
        </div>
      </div>

      {loading && <p className="text-neutral-500">Loading requests...</p>}
      {error && <p className="text-red-600">{error}</p>}

              {/* Employee: one card per client, click to expand */}
      {!loading && !error && !isAdmin && (
        <div className="space-y-4">
          {clients.length === 0 ? (
            <p className="text-neutral-500">You have no clients assigned yet.</p>
          ) : (
            clients.map((client) => {
              const clientRequests = requests.filter((r) => r.clientId === client.userId);
              const openCount = clientRequests.filter((r) => r.status !== "COMPLETED").length;
              const isOpen = openClientId === client.id;

              return (
                <div key={client.id} className="bg-white rounded-xl border border-neutral-200">
                  <button
                    onClick={() => setOpenClientId(isOpen ? null : client.id)}
                    className="w-full flex justify-between items-center p-5 text-left"
                  >
                    <div>
                      <h3 className="font-bold text-[#1A1A1A]">{client.companyName || client.user?.name}</h3>
                      <p className="text-sm text-neutral-500 mt-1">{client.user?.email}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-neutral-500">
                        {clientRequests.length} requests · {openCount} open
                      </span>
                      <span className="text-neutral-400">{isOpen ? "▲" : "▼"}</span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-4 space-y-3 border-t border-neutral-100">
                      {clientRequests.length === 0 ? (
                        <p className="text-sm text-neutral-500">No requests from this client yet.</p>
                      ) : (
                        clientRequests.map((req) => (
                          <RequestCard key={req.id} req={req} onChange={loadData} showClient={false} />
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

           {/* Admin: one card per employee */}
      {!loading && !error && isAdmin && (
        employees.length === 0 ? (
          <p className="text-neutral-500">No employees yet.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {employees.map((emp) => (
              <Link
                key={emp.id}
                to={`/admin/employees/${emp.id}`}
                className="block bg-white rounded-xl border border-neutral-200 p-5 hover:border-[#B8932E] transition-colors"
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-[#1A1A1A]">{emp.user?.name}</h3>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      emp.status === "ACTIVE" ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"
                    }`}
                  >
                    {emp.status === "ACTIVE" ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="text-sm text-neutral-500 mt-1">{emp.designation || "—"}</p>
                <p className="text-xs text-neutral-500 mt-4">
                  {emp._count?.assignments ?? 0} clients · {emp._count?.handledRequests ?? 0} completed
                </p>
              </Link>
            ))}
          </div>
        )
      )}
    </div>
  );
}