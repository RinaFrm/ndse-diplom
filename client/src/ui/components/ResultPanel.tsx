export type ResultKind = "idle" | "loading" | "ok" | "error";

export function ResultPanel({ kind, value }: { kind: ResultKind; value: string }) {
  return (
    <pre
      className={[
        "mt-4 overflow-auto rounded-lg p-3 text-xs",
        kind === "error" ? "bg-red-50 text-red-900" : "bg-slate-50 text-slate-800"
      ].join(" ")}
    >
      {value || ""}
    </pre>
  );
}

