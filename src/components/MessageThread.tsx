import { useState, useEffect } from "react";
import { getMessages, sendMessage } from "../lib/api";

export default function MessageThread({ requestId }: { requestId: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const me = JSON.parse(localStorage.getItem("user") || "{}");

  async function load() {
    setLoading(true);
    try {
      setMessages(await getMessages(requestId));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to load messages");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (open) load();
  }, [open]);

  async function handleSend() {
    if (!text.trim()) return;
    setSending(true);
    try {
      const msg = await sendMessage(requestId, text);
      setMessages((prev) => [...prev, msg]);
      setText("");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mt-3 pt-3 border-t border-neutral-100">
      <button
        onClick={() => setOpen(!open)}
        className="text-xs font-semibold text-neutral-600 hover:text-[#B8932E]"
      >
        {open ? "Hide messages ▲" : "Messages ▼"}
      </button>

      {open && (
        <div className="mt-3">
          {loading ? (
            <p className="text-xs text-neutral-500 mb-3">Loading...</p>
          ) : messages.length === 0 ? (
            <p className="text-xs text-neutral-500 mb-3">No messages yet.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto mb-3">
              {messages.map((m) => {
                const mine = m.sender?.id === me.id;
                return (
                  <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                        mine ? "bg-[#F7F1E1] text-[#1A1A1A]" : "bg-neutral-100 text-neutral-800"
                      }`}
                    >
                      <p className="text-xs font-semibold text-neutral-500 mb-0.5">
                        {mine ? "You" : m.sender?.name}
                      </p>
                      <p className="whitespace-pre-wrap">{m.body}</p>
                      <p className="text-[10px] text-neutral-400 mt-1">
                        {new Date(m.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSend();
              }}
              placeholder="Write a message..."
              className="flex-1 px-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-[#B8932E]"
            />
            <button
              onClick={handleSend}
              disabled={sending || !text.trim()}
              className="px-4 py-2 rounded-lg bg-[#B8932E] text-white text-sm font-semibold hover:bg-[#C9A94A] disabled:opacity-50"
            >
              {sending ? "..." : "Send"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}