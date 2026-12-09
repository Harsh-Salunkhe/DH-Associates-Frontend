import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { getClient } from "../lib/api";
import RequestCard from "../components/requestCard";

export default function AdminClient() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setClient(await getClient(id!));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [id]);

  if (loading) return <p className="p-12 text-neutral-500">Loading...</p>;
  if (error || !client) return <p className="p-12 text-red-600">{error || "Client not found"}</p>;

  const requests = client.user?.serviceRequests ?? [];
  const openCount = requests.filter((r: any) => r.status !== "COMPLETED").length;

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

      {/* Requests */}
      <h2 className="font-bold text-[#1A1A1A] mb-3">
        Requests ({requests.length}) · {openCount} open
      </h2>
      {requests.length === 0 ? (
        <p className="text-neutral-500">This client hasn't created any requests yet.</p>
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