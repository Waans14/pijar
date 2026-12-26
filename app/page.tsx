import Image from "next/image";
import Link from "next/link";
import Demo from "./components/Demo";

export default function Home() {
  return (
    <main id="home">
      <section className="intro wrap">
        <div className="hero-copy">
          <h1>
            Chat grup ramai?
            <br />
            <span>
              Pijar rangkum.
              <svg preserveAspectRatio="none">
                <use href="#mark" />
              </svg>
              <svg className="rays" viewBox="0 0 42 42">
                <use href="#rays" />
              </svg>
            </span>
          </h1>
          <p>
            Ubah ratusan pesan grup WhatsApp jadi ringkasan singkat, daftar
            tugas, dan jadwal yang jelas.
          </p>
          <div className="actions">
            <Link className="btn yellow" href="/ringkas">
              Ringkas sekarang{" "}
              <svg className="arrow">
                <use href="#arrow" />
              </svg>
            </Link>
            <a className="demo-link" href="#demo">
              <svg aria-hidden="true">
                <use href="#play" />
              </svg>
              Lihat demo
            </a>
          </div>
          <div className="support">
            <svg aria-hidden="true">
              <use href="#lock" />
            </svg>
            Tanpa login. Chat tetap di perangkatmu.
          </div>
        </div>
        <div className="art">
          <Image
            src="/maskot-pijar.webp"
            width={1402}
            height={1122}
            unoptimized
            preload
            alt="Maskot Pijar membawa pensil dan catatan berisi tiga poin penting"
          />
        </div>
      </section>
      <Demo />
      <section id="fitur" className="wrap zone">
        <h2>
          Yang penting, <em>tercatat.</em>
        </h2>
        <div className="features">
          <article>
            <svg aria-hidden="true">
              <use href="#chat-symbol" />
            </svg>
            <h3>Cek pesan asli</h3>
            <p>
              Pilih satu poin ringkasan untuk melihat siapa yang mengirim pesan
              dan kapan.
            </p>
          </article>
          <article>
            <svg aria-hidden="true">
              <use href="#tick" />
            </svg>
            <h3>Centang tugas</h3>
            <p>
              Lihat tugas di satu tempat. Tandai yang sudah selesai sebelum
              mengunduh daftarnya.
            </p>
          </article>
          <article>
            <svg aria-hidden="true">
              <use href="#book" />
            </svg>
            <h3>Simpan hasil</h3>
            <p>
              Unduh ringkasan sebagai TXT atau simpan daftar pengirim dalam
              format CSV.
            </p>
          </article>
        </div>
      </section>
      <section id="cara-kerja" className="wrap zone split">
        <div>
          <h2>
            Mulai dari <em>mana?</em>
          </h2>
          <Link className="btn yellow" href="/ringkas">
            Coba sekarang{" "}
            <svg className="arrow">
              <use href="#arrow" />
            </svg>
          </Link>
        </div>
        <ol>
          <li>
            <h3>Ekspor obrolan</h3>
            <p>
              Di WhatsApp, pilih Ekspor chat lalu Tanpa media. Kalau hasilnya
              ZIP, keluarkan dulu file TXT di dalamnya.
            </p>
          </li>
          <li>
            <h3>Masukkan chat ke Pijar</h3>
            <p>
              Pilih file TXT atau tempel pesan. Gunakan percakapan yang kamu
              punya izin untuk olah.
            </p>
          </li>
          <li>
            <h3>Baca dan cek hasilnya</h3>
            <p>
              Tekan Ringkas chat. Buka sumber untuk mengecek keputusan, jadwal,
              atau orang yang bertugas.
            </p>
          </li>
        </ol>
      </section>
      <section id="privasi" className="wrap note">
        <svg aria-hidden="true">
          <use href="#lock" />
        </svg>
        <div>
          <h2>
            Chatmu tetap <em>milikmu.</em>
          </h2>
          <p>
            Pijar mengolah chat di browser ini. Isi pesan tidak dikirim ke
            server. Hapus sesi atau muat ulang halaman untuk mengosongkan ruang
            kerja. File unduhan dan model AI yang tersimpan tetap ada di
            perangkatmu.
          </p>
        </div>
      </section>
      <section id="faq" className="wrap zone split">
        <h2>
          Sering <em>ditanya</em>
        </h2>
        <div className="questions">
          <details>
            <summary>Apakah perlu daftar atau bayar?</summary>
            <p>
              Gratis, tanpa akun. Gunakan contoh grup untuk mencoba atau
              masukkan chat sendiri.
            </p>
          </details>
          <details>
            <summary>Apakah Pijar membaca WhatsApp saya?</summary>
            <p>
              Pijar hanya mengolah teks yang kamu tempel atau file TXT yang kamu
              pilih. Pijar tidak terhubung ke akun WhatsApp.
            </p>
          </details>
          <details>
            <summary>Bagaimana Pijar memilih pesan?</summary>
            <p>
              Mode Cepat mengenali kata kunci bahasa Indonesia dan memilih
              hingga 12 pesan penting. Selalu cek pesan sumber untuk memastikan
              konteks.
            </p>
          </details>
          <details>
            <summary>Bagaimana cara mencoba AI?</summary>
            <p>
              Setelah menekan Ringkas chat, pilih Coba AI privat. WebLLM
              menjalankan Qwen 2.5 1.5B langsung di perangkat yang mendukung
              WebGPU dan FP16. Unduhan awal sekitar 880 MB dari Hugging Face dan
              GitHub. Browser bisa memakai kembali model selama cache masih
              tersedia. Pilih Hapus model untuk mengosongkan cache model.
            </p>
          </details>
          <details>
            <summary>Siapa saja yang muncul di CSV?</summary>
            <p>
              Hanya pengirim yang terlihat di teks percakapan. Nomor hanya
              tersedia bila tercantum sebagai pengirim.
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}
