import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext.js";
import "./History.css";

export default function History() {
  const { getUserhistory } = useContext(AuthContext);
  const [meetings, setMeetings] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    getUserhistory()
      .then((history) => {
        if (isMounted) {
          setMeetings(history);
          setError("");
        }
      })
      .catch((requestError) => {
        if (isMounted) {
          setError(requestError?.response?.data?.message || "Unable to load meeting history.");
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [getUserhistory]);

  return (
    <main className="history-container">
      <header className="history-header">
        <div>
          <h1>Meeting <span>History</span></h1>
          <p>Review your previous meetings.</p>
        </div>
      </header>

      {loading && <p role="status">Loading meeting history...</p>}
      {error && <p className="history-error" role="alert">{error}</p>}
      {!loading && !error && meetings.length === 0 && (
        <p>No meetings to show yet.</p>
      )}

      <ul className="history-list">
        {meetings.map((meeting) => (
          <li className="history-card" key={meeting._id}>
            <div>
              <h2>{meeting.meetingid}</h2>
              <p>{new Date(meeting.date).toLocaleString()}</p>
            </div>
            <button
              className="history-join"
              type="button"
              onClick={() => navigate(`/${encodeURIComponent(meeting.meetingid)}`)}
            >
              Join again
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
