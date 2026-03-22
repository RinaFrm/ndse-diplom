import { useState } from "react";
import { io, type Socket } from "socket.io-client";

import { pretty } from "../lib/pretty";
import type { ApiResponse, UserDto } from "../lib/types";
import type { ResultKind } from "../components/ResultPanel";

type Mode = "signup" | "signin";

export function AuthPage({
  mode,
  onModeChange,
  socket,
  onSocketChange,
  onSignedInChange,
  onMeChange,
  setResult,
  setResultKind,
  isSignedIn
}: {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  socket: Socket | null;
  onSocketChange: (socket: Socket | null) => void;
  onSignedInChange: (value: boolean) => void;
  onMeChange: (me: UserDto | null) => void;
  setResult: (value: string) => void;
  setResultKind: (kind: ResultKind) => void;
  isSignedIn: boolean;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  async function onSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setResultKind("loading");
    setResult("Отправка...");

    const payload: Record<string, string> = { email, password, name };
    if (contactPhone.trim()) payload.contactPhone = contactPhone.trim();

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const body = (await res.json().catch(() => null)) as ApiResponse<UserDto> | null;
      if (body?.status === "ok") setResultKind("ok");
      else setResultKind("error");
      setResult(pretty(body ?? { httpStatus: res.status }));
    } catch (err) {
      setResultKind("error");
      setResult(pretty({ error: String((err as Error)?.message ?? err) }));
    }
  }

  async function onSignin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setResultKind("loading");
    setResult("Отправка...");

    const payload: Record<string, string> = { email, password };

    try {
      const res = await fetch("/api/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const body = (await res.json().catch(() => null)) as ApiResponse<UserDto> | null;

      if (body?.status === "ok") {
        setResultKind("ok");
        setResult(pretty(body));
        onSignedInChange(true);
        onMeChange(body.data);
        if (!socket) {
          const s = io({ withCredentials: true });
          onSocketChange(s);
        }
        return;
      }

      setResultKind("error");
      setResult(pretty(body ?? { httpStatus: res.status }));
      onSignedInChange(false);
      onMeChange(null);
    } catch (err) {
      setResultKind("error");
      setResult(pretty({ error: String((err as Error)?.message ?? err) }));
      onSignedInChange(false);
      onMeChange(null);
    }
  }

  return (
    <>
      <div className="mt-4 inline-flex rounded-md border border-slate-300 bg-white p-1 text-sm">
        <button
          type="button"
          onClick={() => onModeChange("signup")}
          className={[
            "rounded px-3 py-1",
            mode === "signup" ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
          ].join(" ")}
        >
          Регистрация
        </button>
        <button
          type="button"
          onClick={() => onModeChange("signin")}
          className={[
            "rounded px-3 py-1",
            mode === "signin" ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
          ].join(" ")}
        >
          Вход
        </button>
      </div>

      <form onSubmit={mode === "signup" ? onSignup : onSignin} className="mt-4 grid gap-3">
        <label className="grid gap-1.5">
          <span className="text-sm text-slate-700">Email</span>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="text"
            className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-slate-400"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm text-slate-700">Пароль</span>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-slate-400"
          />
        </label>

        {mode === "signup" ? (
          <>
            <label className="grid gap-1.5">
              <span className="text-sm text-slate-700">Имя</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
                className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-slate-400"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm text-slate-700">Телефон (необязательно)</span>
              <input
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                type="text"
                className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-slate-400"
              />
            </label>
          </>
        ) : null}

        <button
          type="submit"
          className="mt-2 inline-flex h-10 items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
        >
          {mode === "signup" ? "Зарегистрироваться" : "Войти"}
        </button>
      </form>

      {isSignedIn ? (
        <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
          Сессия активна. Можешь перейти в «Объявления» или «Чат».
        </div>
      ) : null}
    </>
  );
}

