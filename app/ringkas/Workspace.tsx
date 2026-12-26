"use client";
import { useState, useRef, useLayoutEffect } from "react";
import {
  parseChat,
  summarize,
  getMembers,
  contactsCsv,
  samples,
} from "@/lib/chat";
import AiSummary from "./AiSummary";
import { CopyButton, PointList, summaryText } from "../components/Summary";

const limit = 5 * 1024 * 1024;
const tooBig = "Maksimal 5 MB. Pilih bagian chat yang lebih pendek.";
const tabs = ["Ringkasan", "Tugas", "Pengirim"] as const;
type Tab = (typeof tabs)[number];

function analyze(text: string) {
  const messages = parseChat(text);
  return {
    messages,
    points: summarize(messages),
    members: getMembers(messages),
  };
}
function download(text: string, filename: string) {
  const link = document.createElement("a");
  const type = filename.endsWith(".csv") ? "text/csv" : "text/plain";
  link.href = URL.createObjectURL(
    new Blob([text], { type: type + ";charset=utf-8" }),
  );
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export default function Workspace() {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof analyze>>();
  const [tab, setTab] = useState<Tab>("Ringkasan");
  const [digest, setDigest] = useState("");
  const [done, setDone] = useState<number[]>([]);
  const file = useRef<HTMLInputElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  function update(value: string) {
    setError("");
    setText(value);
    setDigest("");
    setDone([]);
    setResult(undefined);
  }
  // Next.js can hide a route without discarding its React state.
  // Invalidate pending reads as well, so they cannot refill an old session.
  const session = useRef(0);
  useLayoutEffect(() => {
    const clear = () => {
      session.current++;
      update("");
      setReading(false);
      setTab("Ringkasan");
    };
    window.addEventListener("pagehide", clear);
    return () => {
      window.removeEventListener("pagehide", clear);
      clear();
    };
  }, []);
  async function importFile(f: File) {
    if (!/\.txt$/i.test(f.name))
      return setError("Pilih file TXT. Ekstrak arsip ZIP dulu jika perlu.");
    if (f.size > limit) return setError(tooBig);
    const active = session.current;
    setReading(true);
    try {
      const value = await f.text();
      if (active !== session.current) return;
      if (!value.trim()) {
        setError("File ini kosong. Pilih file lain.");
        return;
      }
      update(value);
    } catch {
      if (active === session.current)
        setError("File tidak dapat dibaca. Coba tempel chat langsung.");
    } finally {
      if (active === session.current) setReading(false);
    }
  }
  function submit() {
    if (!text.trim())
      return setError("Masukkan chat dulu atau pilih “Pakai contoh”.");
    if (new Blob([text]).size > limit) return setError(tooBig);
    const info = analyze(text);
    if (!info.points.length)
      return setError(
        "Belum ada pesan yang bisa diringkas. Tambahkan isi percakapan.",
      );
    setTab("Ringkasan");
    setResult(info);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function back(clear: boolean) {
    setDigest("");
    if (clear) update("");
    else setResult(undefined);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  if (!result)
    return (
      <section id="start">
        <h1>
          Ringkas <em>chat grup.</em>
        </h1>
        <p>Tempel pesan atau pilih file ekspor WhatsApp tanpa media.</p>
        <div className="sheet form">
          <span className="tape" />
          <div className="row">
            <label htmlFor="chat">Isi percakapan</label>
            <button
              className="link"
              disabled={reading}
              onClick={() => update(samples[0].chat)}
            >
              Pakai contoh
            </button>
          </div>
          <textarea
            id="chat"
            ref={input}
            value={text}
            onChange={(e) => update(e.target.value)}
            disabled={reading}
            spellCheck={false}
            autoComplete="off"
            placeholder={
              "Rani: Rapat kita hari Jumat pukul 09.00 ya.\nDimas: Siap, aku bawa contoh desain."
            }
          />
          <div className="tools">
            <input
              type="file"
              hidden
              ref={file}
              accept=".txt,text/plain"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void importFile(f);
              }}
            />
            <button
              id="pick"
              disabled={reading}
              onClick={() => file.current?.click()}
            >
              <svg aria-hidden="true">
                <use href="#clip" />
              </svg>
              {reading ? "Membaca…" : "Pilih file TXT"}
            </button>
            <small>Maks. 5 MB</small>
            {text && (
              <button
                className="link"
                id="erase"
                disabled={reading}
                onClick={() => {
                  update("");
                  input.current?.focus();
                }}
              >
                Kosongkan
              </button>
            )}
          </div>
          {error && <div role="alert">{error}</div>}
          <button
            id="go"
            className="btn yellow"
            disabled={reading}
            onClick={submit}
          >
            Ringkas chat{" "}
            <svg className="arrow" aria-hidden="true">
              <use href="#arrow" />
            </svg>
          </button>
        </div>
        <p className="support">
          <svg aria-hidden="true">
            <use href="#lock" />
          </svg>
          Chat tetap di browser. Ikhtisar AI tersedia setelah diringkas.
        </p>
      </section>
    );

  const points =
    tab === "Tugas"
      ? result.points.filter((p) => p.category === "Tugas")
      : result.points;
  const isCSV = tab === "Pengirim";
  const canExport = isCSV ? result.members.length > 0 : points.length > 0;
  const content =
    (tab === "Ringkasan" && digest
      ? "Ikhtisar AI (Qwen 2.5)\n" + digest + "\n\n"
      : "") + summaryText(points, done);
  function toggle(id: number) {
    setDone((prev) =>
      prev.includes(id) ? prev.filter((n) => n !== id) : [...prev, id],
    );
  }
  return (
    <section id="result">
      <h1>
        Ringkasan <em>Pijar</em>
      </h1>
      <p>
        {result.messages.length} pesan · {result.points.length} poin penting ·{" "}
        {result.members.length} pengirim
      </p>
      <div className="sheet result">
        <span className="tape" />
        <div className="tabs">
          {tabs.map((t) => (
            <button aria-pressed={tab === t} key={t} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="bar">
          <button className="link" onClick={() => back(false)}>
            Edit chat
          </button>
          {!isCSV && canExport && <CopyButton text={content} />}
          {canExport && (
            <button
              id="download"
              className="link"
              onClick={() =>
                isCSV
                  ? download(contactsCsv(result.members), "pengirim-pijar.csv")
                  : download(content, tab.toLowerCase() + "-pijar.txt")
              }
            >
              Unduh {isCSV ? "CSV" : "TXT"}
            </button>
          )}
        </div>
        <div hidden={tab !== "Ringkasan"}>
          <AiSummary
            messages={result.messages}
            summary={digest}
            onSummary={setDigest}
          />
        </div>
        {isCSV ? (
          <div className="senders">
            {canExport ? (
              <>
                <small>
                  Hanya pengirim dan nomor yang muncul di percakapan.
                </small>
                <table>
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>Nomor</th>
                      <th>Pesan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.members.map((m, i) => (
                      <tr key={i}>
                        <td>{m.name || "—"}</td>
                        <td>{m.number || "—"}</td>
                        <td>{m.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : (
              <p>Nama pengirim tidak terbaca. Gunakan format “Nama: pesan”.</p>
            )}
          </div>
        ) : (
          <PointList points={points} done={done} onToggle={toggle} />
        )}
      </div>
      <button id="reset" className="link" onClick={() => back(true)}>
        Hapus sesi
      </button>
    </section>
  );
}
