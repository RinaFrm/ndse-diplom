import type { Socket } from "socket.io-client";

function isObjectId(value: string) {
  return /^[a-fA-F0-9]{24}$/.test(value);
}

export function ChatPage({
  socket,
  socketStatus,
  users,
  meId,
  selectedUserId,
  onSelectedUserIdChange,
  receiverId,
  onReceiverIdChange,
  chatText,
  onChatTextChange,
  chatLog,
  messages,
  onSend
}: {
  socket: Socket | null;
  socketStatus: "disconnected" | "connected" | "error";
  users: { id: string; name: string }[];
  meId: string | null;
  selectedUserId: string;
  onSelectedUserIdChange: (value: string) => void;
  receiverId: string;
  onReceiverIdChange: (value: string) => void;
  chatText: string;
  onChatTextChange: (value: string) => void;
  chatLog: string;
  messages: unknown[];
  onSend: () => void;
}) {
  const receiverIsValid = isObjectId(receiverId);
  const receiverIsMe = Boolean(meId && receiverId === meId);

  const normalizedMessages = messages
    .map((m) => {
      if (!m || typeof m !== "object") return null;
      const msg = m as { author?: unknown; text?: unknown; sentAt?: unknown; _id?: unknown };
      const author = typeof msg.author === "string" ? msg.author : typeof (msg.author as { toString?: unknown })?.toString === "function" ? String(msg.author) : "";
      const text = typeof msg.text === "string" ? msg.text : "";
      const sentAt = typeof msg.sentAt === "string" || msg.sentAt instanceof Date ? new Date(msg.sentAt as any) : null;
      const id = typeof msg._id === "string" ? msg._id : "";
      if (!author || !text) return null;
      return { id, author, text, sentAt };
    })
    .filter(Boolean) as { id: string; author: string; text: string; sentAt: Date | null }[];

  return (
    <>
      <div className="mt-4 text-sm text-slate-700">
        Socket:{" "}
        <span
          className={[
            "rounded px-2 py-0.5 text-xs",
            socketStatus === "connected"
              ? "bg-green-100 text-green-800"
              : socketStatus === "error"
                ? "bg-red-100 text-red-800"
                : "bg-slate-100 text-slate-800"
          ].join(" ")}
        >
          {socketStatus}
        </span>
      </div>

      <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
        Чат работает через Socket.IO и требует аутентификации (сессия Passport). Сначала залогинься во вкладке
        «Аккаунт», затем возвращайся сюда.
      </div>

      <div className="mt-4 grid gap-3 rounded-lg border border-slate-200 bg-white p-3">
        <label className="grid gap-1.5">
          <span className="text-sm text-slate-700">Собеседник</span>
          <select
            value={selectedUserId}
            onChange={(e) => onSelectedUserIdChange(e.target.value)}
            className="h-10 rounded-md border border-slate-300 bg-white px-3 outline-none focus:border-slate-400"
          >
            <option value="">— выбрать —</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
        {users.length === 0 ? (
          <div className="text-sm text-slate-600">
            Сейчас некого выбрать. Для чата нужно минимум 2 пользователя в базе (зарегистрируй второго).
          </div>
        ) : null}

        <label className="grid gap-1.5">
          <span className="text-sm text-slate-700">ID собеседника</span>
          <input
            value={receiverId}
            onChange={(e) => onReceiverIdChange(e.target.value)}
            type="text"
            className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-slate-400"
          />
        </label>
        {!receiverId ? null : receiverIsMe ? (
          <div className="text-sm text-red-700">Нельзя выбрать самого себя.</div>
        ) : !receiverIsValid ? (
          <div className="text-sm text-red-700">ID должен быть Mongo ObjectId (24 символа 0-9a-f).</div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => socket?.emit("getHistory", receiverId)}
            className="inline-flex h-10 items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-100"
            disabled={!socket || !receiverIsValid || receiverIsMe}
          >
            getHistory
          </button>
        </div>

        <label className="grid gap-1.5">
          <span className="text-sm text-slate-700">Текст</span>
          <input
            value={chatText}
            onChange={(e) => onChatTextChange(e.target.value)}
            type="text"
            className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-slate-400"
          />
        </label>
        <button
          type="button"
          onClick={onSend}
          className="inline-flex h-10 items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
          disabled={!socket || !receiverIsValid || receiverIsMe}
        >
          sendMessage
        </button>
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
        <div className="text-sm font-medium text-slate-800">Сообщения</div>
        <div className="mt-3 grid gap-2">
          {normalizedMessages.length === 0 ? (
            <div className="text-sm text-slate-600">Пока нет сообщений. Нажми getHistory или отправь сообщение.</div>
          ) : (
            normalizedMessages.map((m, idx) => {
              const mine = Boolean(meId && m.author === meId);
              return (
                <div key={m.id || String(idx)} className={["flex", mine ? "justify-end" : "justify-start"].join(" ")}>
                  <div
                    className={[
                      "max-w-[85%] rounded-2xl px-3 py-2 text-sm",
                      mine ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-900"
                    ].join(" ")}
                  >
                    <div className="whitespace-pre-wrap break-words">{m.text}</div>
                    {m.sentAt ? (
                      <div className={["mt-1 text-[11px]", mine ? "text-slate-200" : "text-slate-500"].join(" ")}>
                        {m.sentAt.toLocaleString()}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <details className="mt-4">
          <summary className="cursor-pointer text-sm text-slate-700">Показать логи сокета</summary>
          <pre className="mt-2 overflow-auto rounded bg-slate-50 p-3 text-xs text-slate-800 whitespace-pre-wrap">
            {chatLog || "Логов пока нет"}
          </pre>
        </details>
      </div>
    </>
  );
}

