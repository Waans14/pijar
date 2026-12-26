import Link from "next/link";
import Workspace from "./Workspace";
export const metadata = {
  title: "Ringkas chat grup",
  robots: { index: false },
};
export default function Ringkas() {
  return (
    <main id="app">
      <div className="work">
        <Link className="back" href="/">
          <svg className="arrow" aria-hidden="true">
            <use href="#arrow" />
          </svg>{" "}
          Beranda
        </Link>
        <Workspace />
      </div>
    </main>
  );
}
