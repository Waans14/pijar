import test from "node:test";
import assert from "node:assert/strict";
import {
  contactsCsv,
  getMembers,
  parseChat,
  samples,
  summarize,
} from "../lib/chat.ts";

test("Transkrip Android, notifikasi sistem, dan pesan multibaris", () => {
  const messages = parseChat(`01/08/26, 09.00 - Pesan dan panggilan terenkripsi.
01/08/26, 09.01 - Dewi: Pukul 10.00
di aula utama.
01/08/26, 09.02 - +62 812-0000-0000: <Media tidak disertakan>
01/08/26, 09.03 - +62 812-0000-0000: Tolong bawa kabel.`);
  assert.equal(messages.length, 2);
  assert.equal(messages[0].text, "Pukul 10.00\ndi aula utama.");
  assert.deepEqual(getMembers(messages)[1], {
    name: "",
    number: "+6281200000000",
    count: 1,
  });
  assert.deepEqual(
    summarize(messages).map((p) => p.category),
    ["Tugas", "Jadwal"],
  );
});
test("Transkrip iOS, jam 12, dan karakter penanda arah", () => {
  const messages = parseChat(
    "\u200e[6/12/2026, 09:45:00\u202fPM] Bayu: Iuran Rp50.000\n[6/12/2026, 09:45:01 PM] Bayu: OK",
  );
  assert.equal(messages[0].sender, "Bayu");
  assert.equal(getMembers(messages)[0].count, 2);
  assert.equal(summarize(messages)[0].category, "Keuangan");
});
test("Pesan biasa dan format nama tanpa tanggal", () => {
  const messages = parseChat(
    "Bayu: Tolong kirim file\nRapat Senin jam 13:30\nRapat Senin jam 13:30",
  );
  assert.equal(summarize(messages).length, 2);
  assert.equal(getMembers(messages).length, 1);
  assert.deepEqual(summarize(parseChat("   \n")), []);
});
test("Semua contoh memiliki pesan sumber yang sesuai", () => {
  for (const s of samples) {
    const messages = parseChat(s.chat);
    const points = summarize(messages);
    assert.ok(points.length > 0 && points.length < messages.length);
    for (const p of points) assert.equal(messages[p.id].text, p.text);
  }
});
test("CSV mengutip nama dan memperlakukan rumus sebagai teks", () => {
  const csv = contactsCsv(getMembers(parseChat('=1+2: hai\nA, "B": siap')));
  assert.ok(csv.includes("'=1+2"));
  assert.ok(csv.includes('"A, ""B"""'));
});
test("Maksimum dua belas poin dan topik minor tetap muncul", () => {
  const messages = parseChat(
    "A: Tolong hubungi klien\n" +
      Array.from({ length: 1000 }, (_, i) => "B: Rapat hari ke " + i).join(
        "\n",
      ),
  );
  const points = summarize(messages);
  assert.equal(points.length, 12);
  assert.equal(points[0].category, "Tugas");
});
test("Pesan panjang dipadatkan tanpa menghilangkan sumber", () => {
  const text =
    "Informasi tambahan. ".repeat(40) + "Tolong bawa proyektor ke aula.";
  const point = summarize(parseChat(text))[0];
  assert.equal(point.text, text);
  assert.ok(point.summary.length < 240 && point.summary.includes("proyektor"));
});
