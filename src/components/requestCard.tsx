import { downloadDocument, updateStatus, uploadAcknowledgement, changeDueDate } from "../lib/api";
import { STATUS_STYLES, dueInfo, monthLabel } from "../lib/status";
import MessageThread from "./MessageThread";

type Props = {
  req: any;
  onChange: () => void;
  showClient?: boolean;
};

export default function RequestCard({ req, onChange, showClient = true }: Props) {
  const isAdmin = JSON.parse(localStorage.getItem("user") || "{}").role === "ADMIN";
  const due = dueInfo(req.dueDate, req.status, req.completedAt);

  async function handleDueChange(value: string) {
    try {
      await changeDueDate(req.id, value || null);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to change deadline");
    }
    onChange();
  }  
  async function handleStatusChange(newStatus: string) {
    try {
      await updateStatus(req.id, newStatus);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update status");
    }
    onChange();
  }

  async function handleAckUpload(file: File) {
    const referenceNo = window.prompt("Reference number (optional):") || undefined;
    try {
      await uploadAcknowledgement(req.id, file, referenceNo);
      alert("Acknowledgement uploaded");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Upload failed");
    }
    onChange();
  }

  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-5">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-bold text-[#1A1A1A]">{req.service?.name}</h3>
          {req.periodStart && (
            <p className="text-xs font-semibold text-[#B8932E] mt-0.5">↻ {monthLabel(req.periodStart)}</p>
          )}
          <p className="text-sm text-neutral-500 mt-1">
            {showClient && `${req.client?.name} · `}
            {req.service?.act?.name}
          </p>
          {req.handledBy && (
            <p className="text-xs text-neutral-400 mt-1">Completed by {req.handledBy.user?.name}</p>
          )}
          {due && <p className={`text-xs mt-1 ${due.className}`}>{due.label}</p>}
          {isAdmin && (
            <label className="block text-xs text-neutral-500 mt-2">
              Deadline:
              <input
                type="date"
                value={req.dueDate ? req.dueDate.slice(0, 10) : ""}
                onChange={(e) => handleDueChange(e.target.value)}
                className="ml-2 px-2 py-0.5 rounded border border-neutral-300 text-xs"
              />
            </label>
          )}
        </div>
        {req.status === "COMPLETED" ? (
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_STYLES.COMPLETED.className}`}>
            {STATUS_STYLES.COMPLETED.label}
          </span>
        ) : (
          <select
            value={req.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-neutral-700 cursor-pointer"
          >
            <option value="PENDING">Pending</option>
            <option value="DOCUMENTS_RECEIVED">Documents received</option>
            <option value="IN_PROGRESS">In progress</option>
          </select>
        )}
      </div>

      {req.notes && <p className="text-sm text-neutral-600 mt-3">{req.notes}</p>}

      {req.documents?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {req.documents.map((doc: any) => (
            <button
              key={doc.id}
              onClick={() => downloadDocument(doc.id, doc.fileName)}
              className="text-xs font-medium px-3 py-1.5 rounded-lg border border-neutral-300 text-neutral-700 hover:border-[#B8932E] hover:text-[#B8932E] transition-colors"
            >
              ↓ {doc.fileName}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-neutral-100">
        <label className="text-xs font-medium text-neutral-600">
          {req.acknowledgement ? "Replace acknowledgement:" : "Upload acknowledgement:"}
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleAckUpload(file);
              e.target.value = "";
            }}
            className="block mt-1 text-xs text-neutral-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#B8932E] file:text-white file:font-medium file:cursor-pointer hover:file:bg-[#C9A94A]"
          />
        </label>
        {req.acknowledgement?.referenceNo && (
          <p className="text-xs text-neutral-400 mt-2">Ref: {req.acknowledgement.referenceNo}</p>
        )}
      </div>
         <MessageThread requestId={req.id} />
    </div>
  );
}