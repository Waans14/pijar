"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Brand() {
  return (
    <Link className="brand" href="/">
      <svg aria-hidden="true">
        <use href="#bulb" />
      </svg>
      Pijar
    </Link>
  );
}
export function Header() {
  const [menu, setMenu] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const page = usePathname();
  return (
    <header
      className="top wrap"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setMenu(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
      }}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) setMenu(false);
      }}
    >
      <Brand />
      <nav id="nav" className={menu ? "visible" : ""}>
        <Link href="/#fitur">Fitur</Link>
        <Link href="/#cara-kerja">Cara kerja</Link>
        <Link href="/#privasi">Privasi</Link>
        <Link href="/#faq">FAQ</Link>
      </nav>
      {page !== "/ringkas" && (
        <Link className="btn open" href="/ringkas">
          Buka aplikasi{" "}
          <svg aria-hidden="true">
            <use href="#up" />
          </svg>
        </Link>
      )}
      <button
        className="menu"
        ref={toggle}
        aria-label="Menu navigasi"
        aria-controls="nav"
        aria-expanded={menu}
        onClick={() => setMenu(!menu)}
      >
        <svg viewBox="0 0 28 28">
          <path
            d="M3 6Q15 6 25 5M3 14l21-1M4 21l20-1"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </header>
  );
}
