import { useEffect, useState } from "react";
import "./styles.css";

const API = "http://localhost:5000/api/stocks";

export default function App() {
  const emptyForm = {
    code: "",
    name: "",
    brand: "",
    quantity: 0,
    alertLevel: 5,
    unit: "unit",
    isActive: true,
  };

  const [form, setForm] = useState(emptyForm);
  const [stocks, setStocks] = useState([]);
  const [error, setError] = useState("");

  // ---- helpers --------------------------------------------------------------
  const handle = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({
      ...f,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const request = async (url, opts) => {
    const res = await fetch(url, opts);
    if (!res.ok) {
      // If server returns HTML (e.g., 404 page), avoid JSON parse crash
      const text = await res.text();
      throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
    }
    return res.json();
  };

  const load = async () => {
    try {
      setError("");
      const data = await request(API);
      setStocks(data);
    } catch (e) {
      setError(e.message);
    }
  };

  const add = async (e) => {
    e.preventDefault();
    try {
      setError("");
      const payload = {
        ...form,
        quantity: Number(form.quantity),
        alertLevel: Number(form.alertLevel),
      };
      const created = await request(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setStocks((s) => [created, ...s]);
      setForm(emptyForm);
    } catch (e) {
      setError(e.message);
    }
  };

  const remove = async (id) => {
    try {
      setError("");
      await request(`${API}/${id}`, { method: "DELETE" });
      setStocks((s) => s.filter((x) => x._id !== id));
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // ---- UI -------------------------------------------------------------------
  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <span className="logo">💊</span>
          <h1>CuraStock</h1>
          <span className="badge">All good</span>
        </div>
      </header>

      <section className="card">
        <h2>Add medicine</h2>

        <form className="grid" onSubmit={add}>
          <input
            name="code"
            value={form.code}
            onChange={handle}
            placeholder="Code"
          />
          <input
            name="name"
            value={form.name}
            onChange={handle}
            placeholder="Name"
          />
          <input
            name="brand"
            value={form.brand}
            onChange={handle}
            placeholder="Brand"
          />
          <input
            name="quantity"
            type="number"
            value={form.quantity}
            onChange={handle}
            placeholder="Qty"
          />
          <input
            name="alertLevel"
            type="number"
            value={form.alertLevel}
            onChange={handle}
            placeholder="Alert"
          />
          <input
            name="unit"
            value={form.unit}
            onChange={handle}
            placeholder="unit"
          />

          <label className="checkbox">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handle}
            />
            Active
          </label>

          <button className="primary" type="submit">
            Add
          </button>
        </form>

        {error && <p className="error">{error}</p>}
      </section>

      <section className="card">
        <h2>Inventory</h2>

        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Brand</th>
                <th>Qty</th>
                <th>Alert</th>
                <th>Unit</th>
                <th>Status</th>
                <th>Low?</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stocks.length === 0 ? (
                <tr>
                  <td colSpan="9" className="muted">
                    No medicines yet
                  </td>
                </tr>
              ) : (
                stocks.map((s) => (
                  <tr key={s._id}>
                    <td>{s.code}</td>
                    <td>{s.name}</td>
                    <td>{s.brand || "-"}</td>
                    <td>{s.quantity}</td>
                    <td>{s.alertLevel}</td>
                    <td>{s.unit}</td>
                    <td>{s.isActive ? "Active" : "Inactive"}</td>
                    <td>{s.quantity <= s.alertLevel ? "⚠️" : ""}</td>
                    <td className="actions">
                      <button className="danger" onClick={() => remove(s._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
