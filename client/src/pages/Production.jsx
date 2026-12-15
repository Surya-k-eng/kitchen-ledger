import { useCallback, useEffect, useState } from "react";
import { api, money } from "../api";
import ErrorBox from "../components/ErrorBox";

const UNITS = ["kg", "g", "l", "ml", "pcs"];

function IngredientForm({ run }) {
  const blank = { name: "", unit: "kg", stock: "", costPerUnit: "" };
  const [f, setF] = useState(blank);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    const body = { name: f.name, unit: f.unit, stock: Number(f.stock), costPerUnit: Number(f.costPerUnit) };
    if (await run(() => api.post("/ingredients", body), "Ingredient added")) setF(blank);
  }
  return (
    <form className="row" onSubmit={submit}>
      <label>Name<input value={f.name} onChange={set("name")} required placeholder="Rice flour" /></label>
      <label>Unit<select value={f.unit} onChange={set("unit")}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select></label>
      <label>Stock<input type="number" min="0" step="any" value={f.stock} onChange={set("stock")} required style={{ width: 90 }} /></label>
      <label>Cost / unit (₹)<input type="number" min="0" step="any" value={f.costPerUnit} onChange={set("costPerUnit")} required style={{ width: 110 }} /></label>
      <button className="btn">Add</button>
    </form>
  );
}

function ProductForm({ ingredients, run }) {
  const blank = { name: "", price: "", unitsPerBatch: "", recipe: [{ ingredient: "", quantity: "" }] };
  const [f, setF] = useState(blank);
  const setRow = (i, k, v) => setF({ ...f, recipe: f.recipe.map((r, j) => (j === i ? { ...r, [k]: v } : r)) });
  async function submit(e) {
    e.preventDefault();
    const body = {
      name: f.name,
      price: Number(f.price),
      unitsPerBatch: Number(f.unitsPerBatch),
      recipe: f.recipe.filter((r) => r.ingredient).map((r) => ({ ingredient: r.ingredient, quantity: Number(r.quantity) })),
    };
    if (await run(() => api.post("/products", body), "Product added")) setF(blank);
  }
  return (
    <form onSubmit={submit}>
      <div className="row" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <label>Name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required placeholder="Murukku" /></label>
        <label>Price (₹)<input type="number" min="0" step="any" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} required style={{ width: 90 }} /></label>
        <label>Units per batch<input type="number" min="1" step="1" value={f.unitsPerBatch} onChange={(e) => setF({ ...f, unitsPerBatch: e.target.value })} required style={{ width: 110 }} /></label>
      </div>
      <div className="muted" style={{ marginBottom: 6 }}>Recipe: ingredients used for ONE batch</div>
      {f.recipe.map((r, i) => (
        <div className="recipe-row" key={i}>
          <select value={r.ingredient} onChange={(e) => setRow(i, "ingredient", e.target.value)}>
            <option value="">Choose ingredient…</option>
            {ingredients.map((g) => <option key={g._id} value={g._id}>{g.name} ({g.unit})</option>)}
          </select>
          <input type="number" min="0" step="any" placeholder="Quantity" value={r.quantity} onChange={(e) => setRow(i, "quantity", e.target.value)} style={{ width: 100 }} />
        </div>
      ))}
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <button type="button" className="btn ghost" onClick={() => setF({ ...f, recipe: [...f.recipe, { ingredient: "", quantity: "" }] })}>+ Ingredient</button>
        <button className="btn">Add product</button>
      </div>
    </form>
  );
}

function ProduceForm({ products, run }) {
  const [product, setProduct] = useState("");
  const [batches, setBatches] = useState(1);
  async function submit(e) {
    e.preventDefault();
    await run(() => api.post("/production", { product, batches: Number(batches) }), "Batch recorded: ingredients deducted, stock added");
  }
  return (
    <form className="row" onSubmit={submit}>
      <label>Product
        <select value={product} onChange={(e) => setProduct(e.target.value)} required>
          <option value="">Choose…</option>
          {products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
      </label>
      <label>Batches<input type="number" min="1" step="1" value={batches} onChange={(e) => setBatches(e.target.value)} style={{ width: 80 }} /></label>
      <button className="btn">Produce</button>
    </form>
  );
}

export default function Production() {
  const [ingredients, setIngredients] = useState([]);
  const [products, setProducts] = useState([]);
  const [capacity, setCapacity] = useState([]);
  const [batches, setBatches] = useState([]);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const [i, p, c, b] = await Promise.all([api.get("/ingredients"), api.get("/products"), api.get("/products/capacity"), api.get("/production")]);
      setIngredients(i); setProducts(p); setCapacity(c); setBatches(b);
    } catch (e) { setError(e); }
  }, []);
  useEffect(() => { load(); }, [load]);

  // Runs an API call, shows success or the error, refreshes the data. Returns true on success.
  async function run(fn, okMessage) {
    setError(null); setNotice("");
    try { await fn(); setNotice(okMessage); await load(); return true; }
    catch (e) { setError(e); return false; }
  }

  const restock = (g) => {
    const add = Number(window.prompt(`Add how much ${g.unit} of ${g.name}?`));
    if (add > 0) run(() => api.patch(`/ingredients/${g._id}`, { stock: g.stock + add }), `${g.name} restocked`);
  };
  const removeIngredient = (g) => window.confirm(`Delete ${g.name}? Products using it will stop working.`) && run(() => api.del(`/ingredients/${g._id}`), "Ingredient deleted");
  const removeProduct = (p) => window.confirm(`Delete ${p.name}?`) && run(() => api.del(`/products/${p._id}`), "Product deleted");

  return (
    <>
      <ErrorBox error={error} />
      {notice && <div className="alert ok">{notice}</div>}
      <div className="grid">
        <section className="card wide">
          <h2>What can I make now?</h2>
          {capacity.length === 0 ? <div className="empty">Add a product with a recipe to see this.</div> : (
            <div className="table-wrap"><table>
              <thead><tr><th>Product</th><th className="num">Batches possible</th><th className="num">Units</th><th>Runs out first</th></tr></thead>
              <tbody>{capacity.map((c) => (
                <tr key={c.product}><td>{c.name}</td><td className="num">{c.maxBatches}</td><td className="num">{c.maxUnits}</td>
                  <td>{c.maxBatches === 0 ? <span className="pill warn">{c.limitingIngredient}</span> : c.limitingIngredient}</td></tr>
              ))}</tbody>
            </table></div>
          )}
        </section>

        <section className="card">
          <h2>Ingredients</h2>
          <IngredientForm run={run} />
          <div className="table-wrap"><table style={{ marginTop: 12 }}>
            <thead><tr><th>Name</th><th className="num">Stock</th><th className="num">Cost</th><th></th></tr></thead>
            <tbody>{ingredients.map((g) => (
              <tr key={g._id}><td>{g.name}</td><td className="num">{g.stock} {g.unit}</td><td className="num">{money(g.costPerUnit)}/{g.unit}</td>
                <td className="num"><button className="link" onClick={() => restock(g)}>Restock</button><button className="link danger" onClick={() => removeIngredient(g)}>Delete</button></td></tr>
            ))}</tbody>
          </table></div>
          {ingredients.length === 0 && <div className="empty">No ingredients yet.</div>}
        </section>

        <section className="card">
          <h2>Products and recipes</h2>
          <ProductForm ingredients={ingredients} run={run} />
          <div className="table-wrap"><table style={{ marginTop: 12 }}>
            <thead><tr><th>Product</th><th className="num">Price</th><th className="num">Cost/unit</th><th className="num">Margin</th><th className="num">Stock</th><th></th></tr></thead>
            <tbody>{products.map((p) => (
              <tr key={p._id}><td>{p.name}<div className="muted">{p.unitsPerBatch} per batch</div></td><td className="num">{money(p.price)}</td>
                <td className="num">{money(p.costPerUnit)}</td><td className="num">{money(p.marginPerUnit)}</td><td className="num">{p.stock}</td>
                <td className="num"><button className="link danger" onClick={() => removeProduct(p)}>Delete</button></td></tr>
            ))}</tbody>
          </table></div>
        </section>

        <section className="card">
          <h2>Record production</h2>
          <ProduceForm products={products} run={run} />
          <h3>Recent batches</h3>
          {batches.length === 0 ? <div className="empty">No batches yet.</div> : (
            <div className="table-wrap"><table>
              <thead><tr><th>Date</th><th>Product</th><th className="num">Batches</th><th className="num">Units</th><th className="num">Cost</th></tr></thead>
              <tbody>{batches.slice(0, 8).map((b) => (
                <tr key={b._id}><td>{new Date(b.date).toLocaleDateString()}</td><td>{b.productName}</td><td className="num">{b.batches}</td><td className="num">{b.unitsProduced}</td><td className="num">{money(b.totalCost)}</td></tr>
              ))}</tbody>
            </table></div>
          )}
        </section>
      </div>
    </>
  );
}
