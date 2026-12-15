import { useCallback, useEffect, useState } from "react";
import { api, money } from "../api";
import ErrorBox from "../components/ErrorBox";

export default function Sales() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [lines, setLines] = useState([{ product: "", quantity: 1 }]);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const [p, s] = await Promise.all([api.get("/products"), api.get("/sales")]);
      setProducts(p); setSales(s);
    } catch (e) { setError(e); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const setLine = (i, k, v) => setLines(lines.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const priceOf = (id) => products.find((p) => p._id === id)?.price ?? 0;
  const total = lines.reduce((s, l) => s + priceOf(l.product) * Number(l.quantity || 0), 0);

  async function submit(e) {
    e.preventDefault();
    setError(null); setNotice("");
    const items = lines.filter((l) => l.product).map((l) => ({ product: l.product, quantity: Number(l.quantity) }));
    try {
      const sale = await api.post("/sales", { items });
      setNotice(`Sale recorded: ${money(sale.total)}`);
      setLines([{ product: "", quantity: 1 }]);
      await load();
    } catch (err) { setError(err); }
  }

  return (
    <>
      <ErrorBox error={error} />
      {notice && <div className="alert ok">{notice}</div>}
      <div className="grid">
        <section className="card">
          <h2>New sale</h2>
          <form onSubmit={submit}>
            {lines.map((l, i) => (
              <div className="recipe-row" key={i}>
                <select value={l.product} onChange={(e) => setLine(i, "product", e.target.value)} required>
                  <option value="">Choose product…</option>
                  {products.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.stock} in stock, {money(p.price)})</option>)}
                </select>
                <input type="number" min="1" step="1" value={l.quantity} onChange={(e) => setLine(i, "quantity", e.target.value)} style={{ width: 80 }} />
                {lines.length > 1 && <button type="button" className="link danger" onClick={() => setLines(lines.filter((_, j) => j !== i))}>Remove</button>}
              </div>
            ))}
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 10 }}>
              <button type="button" className="btn ghost" onClick={() => setLines([...lines, { product: "", quantity: 1 }])}>+ Item</button>
              <button className="btn">Record sale</button>
              <strong style={{ marginLeft: "auto" }}>Total {money(total)}</strong>
            </div>
          </form>
        </section>

        <section className="card">
          <h2>Recent sales</h2>
          {sales.length === 0 ? <div className="empty">No sales yet.</div> : (
            <div className="table-wrap"><table>
              <thead><tr><th>Date</th><th>Items</th><th className="num">Total</th></tr></thead>
              <tbody>{sales.slice(0, 10).map((s) => (
                <tr key={s._id}><td>{new Date(s.date).toLocaleString()}</td><td>{s.items.map((i) => `${i.quantity} x ${i.name}`).join(", ")}</td><td className="num">{money(s.total)}</td></tr>
              ))}</tbody>
            </table></div>
          )}
        </section>
      </div>
    </>
  );
}
