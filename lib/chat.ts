export interface Message {
  id: number;
  sender: string;
  time: string;
  text: string;
}

export const categories = [
  "Keputusan",
  "Tugas",
  "Jadwal",
  "Keuangan",
  "Pertanyaan",
  "Sorotan",
] as const;
export type Category = (typeof categories)[number];
export type Point = Message & { category: Category; summary: string };

const timestamp =
  /^\[?(\d{1,4}[/.\-]\d{1,2}[/.\-]\d{1,4},?\s+\d{1,2}[:.]\d\d(?:[:.]\d\d)?(?:\s?[AP]M)?)\]?\s*(?:[-–]\s*)?/i;
const byline = /^([^:\n]{1,80}):(?:\s+|$)(.*)$/;
const omitted =
  /^(?:<?media (?:omitted|tidak disertakan)>?|<?(?:image|video|sticker|audio) omitted>?|pesan ini telah dihapus|this message was deleted)[.!]?$/i;

export function parseChat(input: string): Message[] {
  const lines = input
    .replace(/[\u200e\u200f\ufeff]/g, "")
    .replace(/[\u00a0\u202f]/g, " ")
    .split(/\r?\n/);
  const exported = lines.some((line) => timestamp.test(line.trim()));
  const messages: Message[] = [];
  let last: Message | undefined;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const stamp = line.match(timestamp);
    if (exported && !stamp) {
      if (last) last.text += "\n" + line;
      continue;
    }
    const body = line.slice(stamp?.[0].length ?? 0);
    const author = body.match(byline);
    last = undefined;
    if (exported && !author) continue;
    const text = (author?.[2] ?? body).trim();
    if (!text || omitted.test(text)) continue;
    last = {
      id: messages.length,
      sender: author?.[1].trim() || "",
      time: stamp?.[1] || "",
      text,
    };
    messages.push(last);
  }
  return messages;
}

const rules: [Category, RegExp][] = [
  [
    "Pertanyaan",
    /\?\s*$|^(?:apakah|kapan|berapa|siapa|gimana|bagaimana|kenapa|di mana)\b/i,
  ],
  [
    "Keputusan",
    /\b(?:sepakat|setuju pakai|fix|deal|keputusan|diputuskan|memutuskan|disepakati|ditetapkan|finalnya|resmi|batal|dibatalkan|diundur)\b/i,
  ],
  [
    "Keuangan",
    /\brp[.\s]*\d|\b(?:iuran|transfer|anggaran|biaya|bayar|pembayaran|budget|dana|kas|patungan|cicilan|lunas|dp)\b|\d\s*(?:ribu|rb|jt|juta|k)\b/i,
  ],
  [
    "Tugas",
    /\b(?:tolong|mohon|tugas|ditugaskan|jangan lupa|wajib|pastikan|kirim(?:kan)?|harus|deadline|siapkan|buatkan|kerjakan|cek|urus|bawa|hubungi|tangani|kumpulkan|selesaikan|follow up|perlu|bertanggung jawab)\b/i,
  ],
  [
    "Jadwal",
    /\b(?:jadwal|senin|selasa|rabu|kamis|jum['’]?at|sabtu|minggu|agenda|rapat|meeting|acara|tanggal|besok|lusa|malam ini|hari ini|pukul|jam|wib|wita|wit)\b|\d{1,2}[:.]\d{2}\b|\d{1,2} (?:jan|feb|mar|apr|mei|jun|jul|agu|sep|okt|nov|des)/i,
  ],
];
const filler =
  /^(?:hai|halo|oke+y?|ok|siap|baik|makasih|terima kasih|mantap|sip|sipp|setuju|noted|boleh|iya|thanks|wkwk|haha)(?: (?:semua|ya|deh|kak|guys|teman-teman))?[\s.!\p{Extended_Pictographic}]*$/iu;
const stop = new Set(
  "yang kamu dengan dalam untuk udah sudah kita nanti dari bisa kalau buat pada akan juga saya jadi lagi saya jangan mohon tolong hari semua teman".split(
    " ",
  ),
);

// Rank informative messages by shared terms, then balance topics so busy threads cannot dominate.
export function summarize(messages: Message[]): Point[] {
  const counts = new Map<string, number>();
  const seen = new Set<string>();
  const pool = [];
  for (const m of messages.slice().reverse()) {
    const body = m.text.replace(/\s+/g, " ");
    const key = body.toLowerCase();
    if (filler.test(body) || seen.has(key) || !/[\p{L}\d]/u.test(body))
      continue;
    seen.add(key);
    const words = [...new Set(key.match(/[\p{L}\d]{4,}/gu) ?? [])].filter(
      (w) => !stop.has(w),
    );
    for (const word of words) counts.set(word, (counts.get(word) || 0) + 1);
    const rule = rules.find(([, re]) => re.test(body));
    const category = rule?.[0] ?? "Sorotan";
    let excerpt = body;
    if (body.length > 240) {
      const index = rule ? body.search(rule[1]) : 0;
      const start = Math.max(0, index - 80);
      const end = start + 230;
      excerpt =
        (start ? "…" : "") +
        body.slice(start, end) +
        (end < body.length ? "…" : "");
    }
    const clean =
      excerpt.replace(
        /^(?:oke|oh iya|guys|teman-teman|hai semua|halo semua)[!, .]+/i,
        "",
      ) || excerpt;
    const summary = clean[0].toUpperCase() + clean.slice(1);
    pool.push({ point: { ...m, category, summary }, words });
  }
  const ranked = pool
    .map(({ point, words }) => {
      const relevance =
        words.reduce((sum, w) => sum + Math.log(counts.get(w)!), 0) /
        Math.max(1, words.length);
      return {
        point,
        score:
          relevance +
          Math.min(words.length, 8) * 0.2 +
          (point.id / messages.length) * 0.6,
      };
    })
    .sort((a, b) => b.score - a.score);

  const limit = Math.min(
    12,
    Math.max(4, Math.ceil(Math.sqrt(messages.length))),
  );
  const selected: Point[] = [];
  for (let round = 0; round < limit && selected.length < limit; round++) {
    for (const category of categories) {
      const choice = ranked.find(
        ({ point: p }) =>
          p.category === category &&
          !selected.includes(p) &&
          (category !== "Sorotan" ||
            (selected.length < 3 && (p.text.length > 12 || !selected.length))),
      );
      if (choice) selected.push(choice.point);
      if (selected.length === limit) break;
    }
  }
  return selected.sort(
    (a, b) =>
      categories.indexOf(a.category) - categories.indexOf(b.category) ||
      a.id - b.id,
  );
}

export function getMembers(messages: Message[]) {
  const senders = new Map<string, number>();
  for (const { sender } of messages) {
    if (sender) senders.set(sender, (senders.get(sender) || 0) + 1);
  }
  return Array.from(senders, ([name, count]) => {
    const number = /^\+?\d[\d ()-]{6,}\d$/.test(name)
      ? name.replace(/[^\d+]/g, "")
      : "";
    return { name: number ? "" : name, number, count };
  });
}

export function contactsCsv(members: ReturnType<typeof getMembers>) {
  const field = (value: string) =>
    '"' + value.replace(/^[=+@\-\t\r]/, "'$&").replace(/"/g, '""') + '"';
  return (
    "\ufeffNama,Nomor,Pesan\r\n" +
    members
      .map((m) => [field(m.name), field(m.number), m.count].join(","))
      .join("\r\n")
  );
}

export const samples = [
  {
    name: "Tim Kreatif",
    chat: `[25/12/26, 09.12] Rani: Teman-teman, gimana konsep buat launching nanti?
[25/12/26, 09.13] Dimas: Aku suka yang warna pastel kemarin 🙌
[25/12/26, 09.14] Naya: Setuju! Terasa lebih fresh
[25/12/26, 09.15] Rani: Oke, kita sepakat pakai konsep pastel untuk launching produk baru.
[25/12/26, 09.16] Dimas: Mantap!
[25/12/26, 09.17] Rani: Dimas, tolong kirim desain final sebelum Jumat sore ya.
[25/12/26, 09.18] Dimas: Siap 👌
[25/12/26, 09.19] Naya: Meeting berikutnya hari Senin pukul 10.00 WIB di studio.
[25/12/26, 09.20] Rani: Noted!
[25/12/26, 09.21] Naya: Makasih semua!`,
  },
  {
    name: "Trip ke Bromo",
    chat: `[10/04/26, 16.00] Adi: Gimana kalau berangkat dari Malang?
[10/04/26, 16.02] Intan: Fix, kita ambil paket jeep dari Malang.
[10/04/26, 16.03] Adi: Iuran Rp350.000 per orang, paling lambat Rabu.
[10/04/26, 16.04] Rosa: Titik kumpul di Stasiun Malang, Sabtu pukul 00.30.
[10/04/26, 16.05] Intan: Jangan lupa bawa jaket tebal dan sarung tangan.
[10/04/26, 16.08] Adi: Siap!`,
  },
  {
    name: "Keluarga Besar",
    chat: `[05/06/26, 08.00] Mama: Minggu ini kita kumpul di mana?
[05/06/26, 08.03] Bagas: Kita sepakat kumpul di rumah Nenek.
[05/06/26, 08.07] Mama: Makan siang mulai jam 12.30, Minggu ini.
[05/06/26, 08.08] Bagas: Aku bawa buah sama es krim.
[05/06/26, 08.09] Tari: Siap!
[05/06/26, 08.10] Bagas: Makasih semua!`,
  },
];
