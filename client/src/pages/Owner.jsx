import { useEffect, useState } from "react";
import { api, money } from "../api";
import ErrorBox from "../components/ErrorBox";

export default function Owner() {
  const [s, setS] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => { api.get("/owner/summary").then(setS).catch(setError); }, []);

  if (error) return <ErrorBox error={error} />;
  if (!s) return <div className="empty">Loading…</div>;

  const maxDay = Math.max(1, ...s.salesByDay.map((d) => d.revenue));
  const maxUnits = Math.max(1, ...s.topProducts.map((t) => t.unitsSold));

  return (
    <>
      <div className="stats">
        <div className="stat"><div className="label">Revenue</div><div className="value">{money(s.revenue)}</div></div>
        <div className="stat"><div className="label">Production cost</div><div className="value">{money(s.productionCost)}</div></div>
        <div className="stat"><div className="label">Profit</div><div className={`value ${s.profit >= 0 ? "good" : "bad"}`}>{money(s.profit)}</div></div>
        <div className="stat"><div className="label">Sales / units made</div><div className="value">{s.salesCount} / {s.unitsProduced}</div></div>
      </div>
      <div className="grid">
        <section className="card">
          <h2>Top selling products</h2>
          {s.topProducts.length === 0 ? <div className="empty">No sales yet.</div> : s.topProducts.map((t) => (
            <div key={t.name} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>{t.name}</span><span className="muted">{t.unitsSold} sold, {money(t.revenue)}</span></div>
              <div className="bar"><div style={{ width: `${(t.unitsSold / maxUnits) * 100}%` }} /></div>
            </div>
          ))}
        </section>
        <section className="card">
          <h2>Revenue, last 7 days</h2>
          {s.salesByDay.length === 0 ? <div className="empty">No sales in the last 7 days.</div> : s.salesByDay.map((d) => (
            <div key={d.date} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>{d.date}</span><span className="muted">{money(d.revenue)} ({d.sales} sales)</span></div>
              <div className="bar"><div style={{ width: `${(d.revenue / maxDay) * 100}%` }} /></div>
            </div>
          ))}
        </section>
        <section className="card">
          <h2>Low stock warnings</h2>
          <h3>Ingredients</h3>
          {s.lowStockIngredients.length === 0 ? <div className="empty">All ingredients are fine.</div> : s.lowStockIngredients.map((i) => (
            <div key={i.name}><span className="pill warn">{i.name}</span> {i.stock} {i.unit} left</div>
          ))}
          <h3>Finished products</h3>
          {s.lowStockProducts.length === 0 ? <div className="empty">All products are fine.</div> : s.lowStockProducts.map((p) => (
            <div key={p.name}><span className="pill warn">{p.name}</span> {p.stock} left</div>
          ))}
        </section>
      </div>
    </>
  );
}
