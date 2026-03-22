import { useEffect, useState } from "react";
import type { Socket } from "socket.io-client";

import { pretty } from "./lib/pretty";
import { ResultPanel, type ResultKind } from "./components/ResultPanel";
import { AuthPage } from "./pages/AuthPage";
import { AdvertisementsPage } from "./pages/AdvertisementsPage";
import { ChatPage } from "./pages/ChatPage";

export function App() {
  const [page, setPage] = useState<"auth" | "ads" | "chat">("auth");
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [me, setMe] = useState<{ id: string; name: string } | null>(null);
  const [result, setResult] = useState<string>("");
  const [resultKind, setResultKind] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketStatus, setSocketStatus] = useState<"disconnected" | "connected" | "error">("disconnected");
  const [receiverId, setReceiverId] = useState("");
  const [chatText, setChatText] = useState("");
  const [chatLog, setChatLog] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<unknown[]>([]);
  const [users, setUsers] = useState<{ id: string; name: string }[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");

  useEffect(() => {
    if (!socket) return;
    setSocketStatus("disconnected");

    const onConnect = () => {
      setSocketStatus("connected");
      setChatLog((prev) => `${prev}\nconnect: ${socket.id}`);
    };
    const onDisconnect = (reason: unknown) => {
      setSocketStatus("disconnected");
      setChatLog((prev) => `${prev}\ndisconnect: ${String(reason ?? "")}`);
    };
    const onConnectError = (err: unknown) => {
      setSocketStatus("error");
      setChatLog((prev) => `${prev}\nconnect_error: ${String((err as { message?: unknown })?.message ?? err)}`);
    };
    const onNewMessage = (msg: unknown) => {
      setChatLog((prev) => `${prev}\nnewMessage: ${pretty(msg)}`);
      setChatMessages((prev) => [...prev, msg]);
    };
    const onChatHistory = (messages: unknown) => {
      setChatLog((prev) => `${prev}\nchatHistory: ${pretty(messages)}`);
      if (Array.isArray(messages)) setChatMessages(messages);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("newMessage", onNewMessage);
    socket.on("chatHistory", onChatHistory);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("newMessage", onNewMessage);
      socket.off("chatHistory", onChatHistory);
    };
  }, [socket]);

  useEffect(() => {
    if (page !== "chat") return;
    let cancelled = false;
    fetch("/api/users")
      .then((r) => r.json())
      .then((body) => {
        if (cancelled) return;
        if (body && body.status === "ok" && Array.isArray(body.data)) {
          setUsers(
            body.data.filter(
              (u: unknown): u is { id: string; name: string } =>
                Boolean(u && typeof u === "object" && typeof (u as { id?: unknown }).id === "string" && typeof (u as { name?: unknown }).name === "string")
            )
          );
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [page]);

  useEffect(() => {
    if (selectedUserId) setReceiverId(selectedUserId);
  }, [selectedUserId]);

  useEffect(() => {
    setChatMessages([]);
  }, [receiverId]);

  function onLogout() {
    setIsSignedIn(false);
    setMe(null);
    setResultKind("idle");
    setResult("");
    if (socket) socket.disconnect();
    setSocket(null);
    setSocketStatus("disconnected");
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-10">
      <div className="flex items-end justify-between gap-3">
        <h1 className="text-xl font-semibold">
          {page === "auth" ? (mode === "signup" ? "Регистрация" : "Вход") : page === "ads" ? "Объявления" : "Чат"}
        </h1>
        <div className="inline-flex rounded-md border border-slate-300 bg-white p-1 text-sm">
          <button
            type="button"
            onClick={() => setPage("auth")}
            className={[
              "rounded px-3 py-1",
              page === "auth" ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
            ].join(" ")}
          >
            Аккаунт
          </button>
          <button
            type="button"
            onClick={() => setPage("ads")}
            className={[
              "rounded px-3 py-1",
              page === "ads" ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
            ].join(" ")}
          >
            Объявления
          </button>
          <button
            type="button"
            onClick={() => setPage("chat")}
            className={[
              "rounded px-3 py-1",
              page === "chat" ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
            ].join(" ")}
          >
            Чат
          </button>
        </div>
      </div>

      {isSignedIn ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm">
          <div className="text-slate-700">Ты залогинен(а)</div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-9 items-center justify-center rounded-md border border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100"
            >
              Выйти
            </button>
          </div>
        </div>
      ) : null}

      {page === "auth" ? (
        <AuthPage
          mode={mode}
          onModeChange={setMode}
          socket={socket}
          onSocketChange={setSocket}
          onSignedInChange={setIsSignedIn}
          onMeChange={(u) => setMe(u ? { id: u.id, name: u.name } : null)}
          setResult={setResult}
          setResultKind={setResultKind}
          isSignedIn={isSignedIn}
        />
      ) : page === "ads" ? (
        <AdvertisementsPage setResult={setResult} setResultKind={setResultKind} />
      ) : (
        <ChatPage
          socket={socket}
          socketStatus={socketStatus}
          users={me ? users.filter((u) => u.id !== me.id) : users}
          meId={me?.id ?? null}
          selectedUserId={selectedUserId}
          onSelectedUserIdChange={setSelectedUserId}
          receiverId={receiverId}
          onReceiverIdChange={setReceiverId}
          chatText={chatText}
          onChatTextChange={setChatText}
          chatLog={chatLog}
          messages={chatMessages}
          onSend={() => {
            socket?.emit("sendMessage", { receiver: receiverId, text: chatText });
            setChatText("");
          }}
        />
      )}

      <ResultPanel kind={resultKind} value={result} />
    </section>
  );
}

