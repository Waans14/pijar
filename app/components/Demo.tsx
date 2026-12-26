"use client";
import { useState } from "react";
import { samples, parseChat, summarize } from "@/lib/chat";
import { CopyButton, PointList, summaryText } from "./Summary";

const groups = samples.map((sample) => {
  const messages = parseChat(sample.chat);
  return { name: sample.name, messages, points: summarize(messages) };
});

export default function Demo() {
  const [group, setGroup] = useState(0);
  const { name, messages, points } = groups[group];
  return (
    <section
      id="demo"
      className="demo wrap"
      aria-label="Contoh ringkasan interaktif"
    >
      <div className="sheet a">
        <span className="tape" />
        <div className="sheet-head">
          <svg aria-hidden="true">
            <use href="#chat-symbol" />
          </svg>
          <label>
            <b>{name}</b>
            <svg viewBox="0 0 18 11" aria-hidden="true">
              <path
                d="m2 2 7 7 7-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
            <select
              aria-label="Pilih contoh grup"
              value={group}
              onChange={(e) => setGroup(Number(e.target.value))}
            >
              {groups.map((g, i) => (
                <option key={g.name} value={i}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          <span>{messages.length} pesan</span>
        </div>
        <div
          className="messages"
          key={name}
          tabIndex={0}
          aria-label="Pesan grup contoh"
        >
          {messages.map((m) => (
            <article key={m.id} className="bubble">
              <span className="avatar" aria-hidden="true">
                {m.sender[0]}
              </span>
              <div>
                <b>{m.sender}</b>
                <time>{m.time.split(" ").at(-1)?.replace(".", ":")}</time>
                <p>{m.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="between" aria-hidden="true">
        <svg viewBox="0 0 132 81">
          <path
            d="M6 49C20 35 45 28 59 41 78 59 49 77 41 54 36 31 76 14 123 36M105 11l20 25-28 10"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinejoin="round"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>
      <div className="sheet b">
        <span className="tape" />
        <div className="sheet-head">
          <svg aria-hidden="true">
            <use href="#stars" />
          </svg>
          Ringkasan Pijar
          <CopyButton text={summaryText(points)} />
        </div>
        <PointList points={points} />
      </div>
    </section>
  );
}
