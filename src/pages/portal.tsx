import { useState, useEffect } from "react";
import { getMyRequests, downloadAcknowledgement, uploadDocument, logout } from "../lib/api";
import { STATUS_STYLES, dueInfo, monthLabel } from "../lib/status";
import MessageThread from "../components/MessageThread";
import { Link } from "react-router-dom";

export default function Portal() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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
    }, []);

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
        <p className="text-neutral-600">Services agreed with DH Associates</p>
  </div>
<div className="flex gap-3">
  <Link to="/report" className="text-sm font-semibold px-4 py-2 rounded-lg border border-neutral-300 text-neutral-700 hover:border-[#B8932E] hover:text-[#B8932E] transition-colors">
    Monthly report
  </Link>
  <button
    onClick={logout}
    className="text-sm font-semibold px-4 py-2 rounded-lg border border-neutral-300 text-neutral-700 hover:border-[#B8932E] hover:text-[#B8932E] transition-colors"
  >
    Log Out
  </button>
</div>
</div>
      {loading && <p className="text-neutral-500">Loading your requests...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <div className="space-y-3">
          {requests.length === 0 ? (
            <p className="text-neutral-500">
               No services have been set up yet. Our team will add them after your consultation.
            </p>
          ) : (
            requests.map((req) => (
              <div key={req.id} className="bg-white rounded-xl border border-neutral-200 p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-[#1A1A1A]">{req.service?.name}</h3>
                    {req.periodStart && (
                      <p className="text-xs font-semibold text-[#B8932E] mt-0.5">↻ {monthLabel(req.periodStart)}</p>
                    )}
                    <p className="text-sm text-neutral-500 mt-1">{req.service?.act?.name}</p>
                    {(() => {
                      const due = dueInfo(req.dueDate, req.status, req.completedAt);
                      return due && <p className={`text-xs mt-1 ${due.className}`}>{due.label}</p>;
                    })()}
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
                <MessageThread requestId={req.id} />
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}