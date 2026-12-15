import { useState } from "react";
import Production from "./pages/Production";
import Sales from "./pages/Sales";
import Owner from "./pages/Owner";

const TABS = [
  ["production", "Production", Production],
  ["sales", "Sales", Sales],
  ["owner", "Owner Dashboard", Owner],
];

export default function App() {
  const [tab, setTab] = useState("production");
  const Page = TABS.find((t) => t[0] === tab)[2];
  return (
    <div className="app">
      <header>
        <h1>
          Kitchen<span>Ledger</span>
        </h1>
        <nav>
          {TABS.map(([key, label]) => (
            <button key={key} className={tab === key ? "active" : ""} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </nav>
      </header>
      <main>
        <Page />
      </main>
    </div>
  );
}
