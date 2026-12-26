"use client";
import { useLayoutEffect, useRef, useState } from "react";
import type { Message } from "@/lib/chat";
import type { RequestAI, ReplyAI } from "@/lib/ai";
import styles from "./AiSummary.module.css";

type State = ReplyAI | { type: "idle" };
type Props = {
  messages: Message[];
  summary: string;
  onSummary: (value: string) => void;
};

export default function AiSummary({ messages, summary, onSummary }: Props) {
  const [status, setStatus] = useState<State>({ type: "idle" });
  const worker = useRef<Worker | null>(null);

  function stop() {
    worker.current?.terminate();
    worker.current = null;
  }
  useLayoutEffect(() => {
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, []);

  function start(command: RequestAI) {
    stop();
    if (!window.isSecureContext) {
      setStatus({
        type: "error",
        message: "Buka Pijar melalui HTTPS atau localhost untuk memakai AI.",
      });
      return;
    }
    setStatus({
      type: "progress",
      label:
        command.type === "check"
          ? "Memeriksa perangkat dan cache…"
          : command.type === "remove"
            ? "Menghapus model…"
            : "Menyiapkan Qwen…",
    });
    function fail() {
      stop();
      setStatus({
        type: "error",
        message:
          "WebLLM gagal dimulai. Muat ulang halaman atau coba browser lain.",
      });
    }
    try {
      const active = new Worker(
        new URL("./summary.worker.ts", import.meta.url),
        { type: "module" },
      );
      worker.current = active;
      active.onerror = () => {
        if (worker.current === active) fail();
      };
      active.onmessage = ({ data }: MessageEvent<ReplyAI>) => {
        if (worker.current !== active) return;
        if (data.type !== "progress") stop();
        if (data.type === "done") onSummary(data.summary);
        setStatus(data);
      };
      active.postMessage(command);
    } catch {
      fail();
    }
  }

  function cancel() {
    stop();
    setStatus({ type: "idle" });
  }

  const compact = status.type === "idle" && !summary;
  const percent =
    status.type === "progress" && status.fraction !== undefined
      ? Math.round(status.fraction * 100)
      : undefined;
  return (
    <aside aria-label="Ikhtisar AI" className={styles.note}>
      <div className={compact ? styles.row : undefined}>
        <div>
          <h2>
            <svg aria-hidden="true">
              <use href="#stars" />
            </svg>
            Ikhtisar AI
          </h2>
          {compact && (
            <p>Rangkum percakapan dalam satu paragraf di perangkatmu.</p>
          )}
        </div>
        {compact && (
          <button
            className={styles.primary}
            onClick={() => start({ type: "check" })}
          >
            Coba AI privat
          </button>
        )}
      </div>
      {summary && (
        <div className={styles.digest}>
          <p>{summary}</p>
          <small>Qwen 2.5 · AI bisa keliru. Cek kembali pesan sumber.</small>
        </div>
      )}
      <div role="status">
        {status.type === "ready" && (
          <p>
            {status.cached
              ? "Qwen 2.5 1.5B sudah ada di cache browser. Chat diproses di perangkat ini."
              : status.partial
                ? "Unduhan Qwen 2.5 1.5B belum lengkap. Lanjutkan unduhan (total ±880 MB) atau hapus berkas yang sudah tersimpan."
                : "Unduh Qwen 2.5 1.5B (±880 MB) dari Hugging Face dan GitHub. Browser akan memakai kembali model selama cache tersedia. Isi chat tetap di perangkatmu."}
          </p>
        )}
        {status.type === "progress" && (
          <>
            <p>
              {status.label} {percent !== undefined && percent + "%"}
            </p>
            <progress aria-label={status.label} max="100" value={percent} />
          </>
        )}
        {status.type === "removed" && <p>Model dihapus dari cache browser.</p>}
        {status.type === "error" && (
          <p>{status.message} Poin Mode Cepat tetap tersedia.</p>
        )}
      </div>
      {!compact && (
        <div className={styles.actions}>
          {status.type === "ready" ? (
            <button
              className={styles.primary}
              onClick={() =>
                start({ type: "run", messages, allowDownload: !status.cached })
              }
            >
              {status.cached ? "Muat & ringkas" : "Unduh & ringkas"}
            </button>
          ) : (
            status.type !== "progress" && (
              <button className="link" onClick={() => start({ type: "check" })}>
                {status.type === "error"
                  ? "Coba lagi"
                  : summary
                    ? "Ringkas ulang"
                    : "Coba AI privat"}
              </button>
            )
          )}
          {(status.type === "progress" ||
            status.type === "ready" ||
            status.type === "error") && (
            <button className="link" onClick={cancel}>
              {status.type === "error" ? "Tutup" : "Batal"}
            </button>
          )}
          {(status.type === "done" ||
            (status.type === "ready" && (status.cached || status.partial))) && (
            <button
              className="link"
              onClick={() => {
                if (
                  window.confirm(
                    "Hapus model Qwen dari browser ini? Untuk memakai AI lagi, kamu perlu mengunduh model kembali.",
                  )
                )
                  start({ type: "remove" });
              }}
            >
              Hapus model
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
