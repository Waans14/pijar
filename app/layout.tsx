import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import Sketches from "./components/Sketches";
import { Brand, Header } from "./components/Header";
import "./globals.css";

const brush = localFont({
  src: "./fonts/caveat-brush.woff2",
  variable: "--brush",
  weight: "400",
});
const note = localFont({
  src: "./fonts/caveat.woff2",
  variable: "--caveat",
  weight: "400 700",
});
const body = localFont({
  src: "./fonts/nunito.woff2",
  variable: "--nunito",
  weight: "200 900",
});

export const metadata: Metadata = {
  title: { default: "Pijar – Ringkasan chat WhatsApp", template: "%s | Pijar" },
  description:
    "Temukan keputusan, tugas, dan jadwal di chat grup WhatsApp. Ringkas di perangkatmu tanpa login.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${brush.variable} ${note.variable} ${body.variable}`}
    >
      <body>
        <Sketches />
        <Header />
        {children}
        <footer className="wrap">
          <Brand />
          <div>
            <Link href="/#privasi">Privasi</Link>
            <Link href="/#faq">FAQ</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
