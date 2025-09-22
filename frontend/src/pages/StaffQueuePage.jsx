import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import http from "../api/http";

export default function StaffQueuePage() {
  const { sessionId } = useParams();

  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  // receptionist inputs for walk-ins
  const [walkinName, setWalkinName] = useState("");
  const [walkinId, setWalkinId] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      // staff view returns walk-in details but hides online patient info
      const { data } = await http.get(`/api/queue/${sessionId}/staff`);
      setQueue(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load queue");
      setQueue([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

    const addWalkIn = async () => {
    if (!walkinName.trim() || !walkinId.trim()) {
      alert("Please enter walk-in Name and ID");
      return;
    }
    try {
      setAdding(true);
      await http.post(`/api/queue/${sessionId}/walkin`, {
        name: walkinName.trim(),
        externalId: walkinId.trim(),
      });
      setWalkinName("");
      setWalkinId("");
      await load();
    } catch (e) {
  alert(
    e?.response?.data?.message ||   // backend message (preferred)
    e?.message ||                    // generic JS/axios message
    "Error adding walk-in"           // fallback
  );
    } finally {
      setAdding(false);
    }
  };


  return (
    <div className="container">
      <div className="h1">Queue</div>

      {/* Walk-in inputs */}
      <div className="card" style={{ maxWidth: 520, marginBottom: 12 }}>
        <div className="row" style={{ gap: 8 }}>
          <input
            className="input"
            placeholder="Walk-in name"
            value={walkinName}
            onChange={(e) => setWalkinName(e.target.value)}
          />
          <input
            className="input"
            placeholder="Walk-in ID (NIC/Passport/Hospital No.)"
            value={walkinId}
            onChange={(e) => setWalkinId(e.target.value)}
          />
          <button className="btn btn-primary" onClick={addWalkIn} disabled={adding}>
            {adding ? "Adding…" : "Add Walk-in"}
          </button>
          <button className="btn btn-ghost" onClick={load}>Refresh</button>
        </div>
      </div>

      {loading && <div className="sub">Loading…</div>}
      {error && <div className="sub" style={{ color: "#F11A7B" }}>{error}</div>}

      {!loading && !error && (
        <div className="card" style={{ maxWidth: 520 }}>
          {queue.length === 0 ? (
            <div className="sub">No one in the queue yet.</div>
          ) : (
            <ol style={{ margin: 0, paddingLeft: 20 }}>
              {queue.map((item) => (
                <li key={item._id} style={{ marginBottom: 6 }}>
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <span>#{item.position}</span>

                    {/* Only walk-ins show details to staff */}
                    {item.kind === "walkin" && item.walkinInfo ? (
                      <span className="sub">
                        {item.walkinInfo.name} ({item.walkinInfo.externalId})
                      </span>
                    ) : (
                      <span className="sub">online</span>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
