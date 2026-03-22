import { useState } from "react";

import { pretty } from "../lib/pretty";
import type { ApiResponse, AdListItem } from "../lib/types";
import { isAdListItem } from "../lib/types";
import type { ResultKind } from "../components/ResultPanel";

export function AdvertisementsPage({
  setResult,
  setResultKind
}: {
  setResult: (value: string) => void;
  setResultKind: (kind: ResultKind) => void;
}) {
  const [ads, setAds] = useState<unknown[] | null>(null);
  const [newAdTitle, setNewAdTitle] = useState("");
  const [newAdDescription, setNewAdDescription] = useState("");
  const [newAdFiles, setNewAdFiles] = useState<FileList | null>(null);

  async function loadAdvertisements() {
    setResultKind("loading");
    setResult("Загрузка объявлений...");
    setAds(null);

    try {
      const res = await fetch("/api/advertisements");
      const body = (await res.json().catch(() => null)) as ApiResponse<unknown[]> | null;

      if (body && body.status === "ok" && Array.isArray(body.data)) {
        setResultKind("ok");
        setAds(body.data);
        setResult(pretty(body));
        return;
      }

      setResultKind("error");
      setResult(pretty(body ?? { httpStatus: res.status }));
    } catch (err) {
      setResultKind("error");
      setResult(pretty({ error: String((err as Error)?.message ?? err) }));
    }
  }

  async function createAdvertisement(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setResultKind("loading");
    setResult("Создание объявления...");

    const fd = new FormData();
    fd.append("shortTitle", newAdTitle);
    fd.append("description", newAdDescription);
    if (newAdFiles) {
      Array.from(newAdFiles).forEach((f) => fd.append("images", f));
    }

    try {
      const res = await fetch("/api/advertisements", { method: "POST", body: fd });
      const body = await res.json().catch(() => null);
      setResultKind(body?.status === "ok" ? "ok" : "error");
      setResult(pretty({ httpStatus: res.status, body }));
      if (body?.status === "ok") {
        setNewAdTitle("");
        setNewAdDescription("");
        setNewAdFiles(null);
        await loadAdvertisements();
      }
    } catch (err) {
      setResultKind("error");
      setResult(pretty({ error: String((err as Error)?.message ?? err) }));
    }
  }

  async function deleteAdvertisementById(id: string) {
    setResultKind("loading");
    setResult("Удаление объявления...");

    try {
      const res = await fetch(`/api/advertisements/${encodeURIComponent(id)}`, { method: "DELETE" });
      const body = await res.json().catch(() => null);
      setResultKind(body?.status === "ok" ? "ok" : "error");
      setResult(pretty({ httpStatus: res.status, body }));
      if (body?.status === "ok") await loadAdvertisements();
    } catch (err) {
      setResultKind("error");
      setResult(pretty({ error: String((err as Error)?.message ?? err) }));
    }
  }

  return (
    <>
      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={loadAdvertisements}
          className="inline-flex h-10 items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
        >
          Загрузить список
        </button>
        <div className="text-sm text-slate-600">{ads ? `Загружено: ${ads.length}` : ""}</div>
      </div>

      <div className="mt-4 grid gap-4">
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
          Создание и удаление требуют аутентификации. Если ты не залогинен(а), сервер вернёт 401 — это нормально для
          проверки.
        </div>

        <form onSubmit={createAdvertisement} className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-sm font-medium text-slate-800">Создать объявление</div>
          <div className="mt-3 grid gap-3">
            <label className="grid gap-1.5">
              <span className="text-sm text-slate-700">Заголовок</span>
              <input
                value={newAdTitle}
                onChange={(e) => setNewAdTitle(e.target.value)}
                type="text"
                className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-slate-400"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm text-slate-700">Описание</span>
              <input
                value={newAdDescription}
                onChange={(e) => setNewAdDescription(e.target.value)}
                type="text"
                className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-slate-400"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm text-slate-700">Картинки</span>
              <input
                onChange={(e) => setNewAdFiles(e.currentTarget.files)}
                type="file"
                multiple
                className="block text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:text-white hover:file:bg-slate-800"
              />
            </label>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
            >
              Создать
            </button>
          </div>
        </form>
      </div>

      {ads ? (
        <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-sm font-medium text-slate-800">Список объявлений</div>
          <div className="mt-3 grid gap-3">
            {ads.filter(isAdListItem).map((ad) => (
              <AdCard key={ad.id} ad={ad} onDelete={deleteAdvertisementById} />
            ))}
          </div>

          <details className="mt-4">
            <summary className="cursor-pointer text-sm text-slate-700">Показать сырой JSON</summary>
            <pre className="mt-2 overflow-auto rounded bg-slate-50 p-3 text-xs text-slate-800">{pretty(ads)}</pre>
          </details>
        </div>
      ) : null}
    </>
  );
}

function AdCard({ ad, onDelete }: { ad: AdListItem; onDelete: (id: string) => void }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-slate-900">{ad.shortTitle || "(без названия)"}</div>
          <div className="mt-1 text-xs text-slate-600">
            {ad.user?.name ? ad.user.name : ad.user?.id ? `user: ${ad.user.id}` : ""}
            {ad.createdAt ? ` · ${new Date(ad.createdAt).toLocaleString()}` : ""}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDelete(ad.id)}
          className="shrink-0 inline-flex h-8 items-center justify-center rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 hover:bg-slate-100"
        >
          Удалить
        </button>
      </div>
      {ad.description ? <div className="mt-2 text-sm text-slate-700">{ad.description}</div> : null}
      {Array.isArray(ad.images) && ad.images.length ? (
        <div className="mt-2 grid gap-1 text-xs text-slate-700">
          {ad.images.map((src) => (
            <a key={src} href={src} target="_blank" rel="noreferrer" className="truncate underline">
              {src}
            </a>
          ))}
        </div>
      ) : null}
      <div className="mt-2 text-xs text-slate-500">id: {ad.id}</div>
    </div>
  );
}

