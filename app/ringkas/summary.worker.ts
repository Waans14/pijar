import {
  CreateMLCEngine,
  deleteModelAllInfoInCache,
  hasModelInCache,
} from "@mlc-ai/web-llm";
import {
  modelId,
  summarizeChat,
  type RequestAI,
  type ReplyAI,
} from "../../lib/ai";

function reply(data: ReplyAI) {
  self.postMessage(data);
}

self.onmessage = async ({ data }: MessageEvent<RequestAI>) => {
  let loaded = false;
  try {
    if (data.type === "remove") {
      await deleteModelAllInfoInCache(modelId);
      return reply({ type: "removed" });
    }
    if (data.type === "check") {
      const adapter = await navigator.gpu?.requestAdapter().catch(() => null);
      if (!adapter?.features.has("shader-f16")) {
        return reply({
          type: "error",
          message:
            "AI perlu WebGPU dengan dukungan FP16. Coba browser terbaru dengan akselerasi grafis aktif.",
        });
      }
      const cached = await hasModelInCache(modelId);
      // A cancelled download can leave individual model shards behind.
      const partial =
        !cached &&
        (await (await caches.open("webllm/model")).keys()).some(
          (key) =>
            key.url.includes("/" + modelId + "/") && key.url.endsWith(".bin"),
        );
      return reply({ type: "ready", cached, partial });
    }
    // Another tab may have evicted the model since the consent screen.
    if (!data.allowDownload && !(await hasModelInCache(modelId))) {
      return reply({ type: "ready", cached: false });
    }
    const engine = await CreateMLCEngine(modelId, {
      logLevel: "SILENT",
      initProgressCallback: ({ progress, text }) => {
        reply({
          type: "progress",
          label: text.startsWith("Fetching param cache")
            ? "Mengunduh Qwen…"
            : "Memuat Qwen…",
          fraction: progress,
        });
      },
    });
    loaded = true;
    const summary = await summarizeChat(
      data.messages,
      async (text) => (await engine.tokenize(text)).length,
      async (prompt, instructions) => {
        await engine.resetChat();
        const result = await engine.chat.completions.create({
          messages: [
            { role: "system", content: instructions },
            { role: "user", content: prompt },
          ],
          temperature: 0,
          max_tokens: 320,
          stream: false,
        });
        const choice = result.choices[0];
        if (choice.finish_reason !== "stop") throw new Error("Incomplete");
        return choice.message.content ?? "";
      },
      (label) => reply({ type: "progress", label }),
    );
    reply({ type: "done", summary });
  } catch {
    // Keep model errors and any input they may contain out of the UI.
    let message =
      "Model gagal dimuat. Periksa koneksi, ruang penyimpanan dan memori perangkat.";
    if (data.type === "remove")
      message =
        "Model gagal dihapus. Coba hapus data situs ini dari pengaturan browser.";
    else if (data.type === "check")
      message =
        "Cache tidak dapat diakses. Izinkan penyimpanan data situs di browser.";
    else if (loaded)
      message =
        "AI belum berhasil merangkum. Coba potong percakapan atau tutup tab lain.";
    reply({ type: "error", message });
  }
};
