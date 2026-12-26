"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Point } from "@/lib/chat";

export function summaryText(points: Point[], done: number[] = []) {
  return points
    .map((p) => {
      const status =
        p.category !== "Tugas" ? "" : done.includes(p.id) ? "[x] " : "[ ] ";
      return (
        p.category +
        " • " +
        status +
        p.summary +
        (p.sender ? " (" + p.sender + ")" : "")
      );
    })
    .join("\n\n");
}

export function CopyButton({ text }: { text: string }) {
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2300);
    return () => clearTimeout(timer);
  }, [notice]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Ringkasan tersalin!");
    } catch {
      setNotice("Izinkan akses salin di browser.");
    }
  }
  return (
    <>
      <button
        className="copy"
        title="Salin ringkasan"
        aria-label="Salin ringkasan"
        onClick={copy}
      >
        <svg aria-hidden="true">
          <use href="#copy" />
        </svg>
      </button>
      {notice &&
        createPortal(
          <div className="toast" role="status">
            {notice}
          </div>,
          document.body,
        )}
    </>
  );
}

const icons = {
  Keputusan: "tick",
  Tugas: "book",
  Pertanyaan: "chat-symbol",
  Sorotan: "stars",
  Jadwal: "stars",
  Keuangan: "stars",
};

export function PointList({
  points,
  done = [],
  onToggle,
}: {
  points: Point[];
  done?: number[];
  onToggle?: (id: number) => void;
}) {
  const [source, setSource] = useState<Point>();
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="points">
      {!points.length && <p>Belum ada tugas yang terdeteksi.</p>}
      {points.map((p) => (
        <div
          className={`point ${p.category}${done.includes(p.id) ? " done" : ""}`}
          key={p.id}
        >
          {p.category === "Tugas" && onToggle ? (
            <input
              type="checkbox"
              checked={done.includes(p.id)}
              onChange={() => onToggle(p.id)}
              aria-label={"Selesai • " + p.summary}
            />
          ) : (
            <svg aria-hidden="true">
              <use href={"#" + icons[p.category]} />
            </svg>
          )}
          <button
            title="Lihat pesan sumber"
            onClick={() => {
              setSource(p);
              dialog.current?.showModal();
            }}
          >
            <strong>{p.category}</strong>
            <span>{p.summary}</span>
            {onToggle && (
              <small>{p.sender && p.sender + " · "}Lihat sumber ↗</small>
            )}
          </button>
        </div>
      ))}
      <dialog
        ref={dialog}
        aria-label="Pesan sumber"
        onClose={() => setSource(undefined)}
      >
        <header>
          <h3>Pesan sumber</h3>
          <button aria-label="Tutup" onClick={() => dialog.current?.close()}>
            ×
          </button>
        </header>
        {source && (
          <div className="original">
            <b>
              {[source.sender || "Pesan", source.time]
                .filter(Boolean)
                .join(" · ")}
            </b>
            {source.text}
          </div>
        )}
      </dialog>
    </div>
  );
}
