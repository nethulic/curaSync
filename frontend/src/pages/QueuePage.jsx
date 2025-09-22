import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import http from "../api/http";

export default function QueuePage() {
  const { sessionId } = useParams();
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await http.get(`/api/queue/${sessionId}`);
        setQueue(Array.isArray(data) ? data : []);
      } finally {
        setLoading(false);
      }
    })();
  }, [sessionId]);

  return (
    <div className="container">
      <div className="h1">Queue</div>
      {loading ? (
        <div className="sub">Loading…</div>
      ) : queue.length === 0 ? (
        <div className="sub">No one in the queue yet.</div>
      ) : (
        <ol className="card" style={{ paddingLeft: 20, maxWidth: 520 }}>
          {queue.map((item) => (
            <li key={item._id} style={{ marginBottom: 6 }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span>#{item.position}</span>
                <span className="sub">{item.kind}</span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
