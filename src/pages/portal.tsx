import { useState, useEffect } from "react";
import { getMyRequests, downloadAcknowledgement, createRequest, uploadDocument, getServices, logout } from "../lib/api";
const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Pending", className: "bg-neutral-100 text-neutral-600" },
  DOCUMENTS_RECEIVED: { label: "Documents received", className: "bg-amber-50 text-amber-700" },
  IN_PROGRESS: { label: "In progress", className: "bg-blue-50 text-blue-700" },
  COMPLETED: { label: "Completed", className: "bg-green-50 text-green-700" },
};
export default function Portal() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [acts, setActs] = useState<any[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  async function loadRequests() {
    try {
      const data = await getMyRequests();
      setRequests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }



   useEffect(() => {
    loadRequests();
    getServices()
      .then(setActs)
      .catch(() => setError("Failed to load services"));
  }, []);

  function toggleService(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  async function handleCreate() {
    if (selected.length === 0) {
      alert("Please select at least one service");
      return;
    }
    setSubmitting(true);
    try {
      await createRequest(selected, notes);
      setSelected([]);
      setNotes("");
      await loadRequests();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create request");
    } finally {
      setSubmitting(false);
    }
  }

async function handleDocUpload(requestId: string, file: File) {
  try {
    await uploadDocument(requestId, file);
    await loadRequests(); // refresh to show the new document
    alert("Document uploaded");
  } catch (err) {
    alert(err instanceof Error ? err.message : "Upload failed");
  }
}

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-12">
      <div className="flex justify-between items-start mb-8">
  <div>
    <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Client Portal</h1>
    <p className="text-neutral-600">Your compliance requests</p>
  </div>
  <button
    onClick={logout}
    className="text-sm font-semibold px-4 py-2 rounded-lg border border-neutral-300 text-neutral-700 hover:border-[#B8932E] hover:text-[#B8932E] transition-colors"
  >
    Log Out
  </button>
</div>
      <div className="bg-white rounded-xl border border-neutral-200 p-6 mb-8">
  <h2 className="font-bold text-[#1A1A1A] mb-4">New Request</h2>

  <p className="text-sm font-semibold text-neutral-700 mb-2">
    Select services <span className="text-red-500">*</span>
  </p>
  <div className="max-h-80 overflow-y-auto border border-neutral-200 rounded-lg p-4 space-y-5 mb-4">
    {acts.map((act) => (
      <div key={act.id}>
        <p className="text-sm font-bold text-[#1A1A1A] mb-2">{act.name}</p>
        <div className="grid sm:grid-cols-2 gap-2">
          {act.services.map((s: any) => (
            <label key={s.id} className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={selected.includes(s.id)}
                onChange={() => toggleService(s.id)}
                className="accent-[#B8932E]"
              />
              {s.name}
            </label>
          ))}
        </div>
      </div>
    ))}
  </div>
  <p className="text-xs text-neutral-500 mb-4">{selected.length} service(s) selected</p>

  <div className="mb-4">
    <label className="block text-sm font-semibold text-neutral-700 mb-1">
      Details (optional)
    </label>
    <textarea
      value={notes}
      onChange={(e) => setNotes(e.target.value)}
      placeholder="Describe what you need help with..."
      rows={3}
      className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-[#B8932E]"
    />
  </div>

  <button
    onClick={handleCreate}
    disabled={submitting}
    className="px-5 py-2.5 rounded-lg bg-[#B8932E] text-white font-semibold text-sm hover:bg-[#C9A94A] transition-colors disabled:opacity-60"
  >
    {submitting ? "Creating..." : "Submit Request"}
  </button>
</div>
      {loading && <p className="text-neutral-500">Loading your requests...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <div className="space-y-3">
          {requests.length === 0 ? (
            <p className="text-neutral-500">
              You have no requests yet. Create one to get started.
            </p>
          ) : (
            requests.map((req) => (
              <div key={req.id} className="bg-white rounded-xl border border-neutral-200 p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-[#1A1A1A]">{req.service?.name}</h3>
                    <p className="text-sm text-neutral-500 mt-1">{req.service?.act?.name}</p>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_STYLES[req.status]?.className}`}>
                    {STATUS_STYLES[req.status]?.label ?? req.status}
                  </span>
                </div>

                {req.notes && <p className="text-sm text-neutral-600 mt-3">{req.notes}</p>}

                {req.documents?.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {req.documents.map((doc: any) => (
                      <li key={doc.id} className="text-xs text-neutral-500">
                        • {doc.fileName}
                      </li>
                    ))}
                  </ul>
                )}
                               {req.status !== "COMPLETED" && (
                  <div className="mt-3">
                    <label className="text-xs font-medium text-neutral-600">
                      Upload a document:
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleDocUpload(req.id, file);
                          e.target.value = "";
                        }}
                        className="block mt-1 text-xs text-neutral-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-neutral-800 file:text-white file:font-medium file:cursor-pointer hover:file:bg-neutral-700"
                      />
                    </label>
                  </div>
                )}
                {/* Acknowledgement download — only when it exists */}
                {req.acknowledgement && (
                  <div className="mt-3 pt-3 border-t border-neutral-100">
                    <button
                     onClick={() => downloadAcknowledgement(req.id, req.acknowledgement.fileName)}
                      className="text-xs font-semibold px-4 py-2 rounded-lg bg-[#B8932E] text-white hover:bg-[#C9A94A] transition-colors"
                    >
                      ↓ Download Acknowledgement
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}