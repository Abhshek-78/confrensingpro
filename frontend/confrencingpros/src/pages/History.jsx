import React, { useContext, useEffect, useState } from "react";

import { AuthContext } from "../context/AuthContext";

import {
  FiClock,
  FiUsers,
  FiSearch,
  FiTrash2,
  FiRefreshCw,
  FiVideo,
} from "react-icons/fi";

import { useNavigate } from "react-router-dom";

function History() {

  const { getUserhistory } = useContext(AuthContext);

  const [meetings, setMeetings] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {

    const fetchHistory = async () => {

      try {

        const history = await getUserhistory();

        setMeetings(history);

      } catch (err) {

        console.log(err);

      }

    };

    fetchHistory();

  }, []);

  return (

    <div className="history-container">

      {/* Header */}

      <div className="history-header">

        <div>

          <h1>
            Meeting <span>History</span>
          </h1>

          <p>Review all your previous meetings.</p>

        </div>

        <div className="search-box">

          <FiSearch />

          <input
            type="text"
            placeholder="Search meeting..."
          />

        </div>

      </div>

      {/* Cards */}

      <div className="history-list">

        {meetings.map((meeting) => (

          <div className="history-card" key={meeting._id}>

            <div className="left">

              <div className="meeting-icon">
                <FiVideo />
              </div>

              <div>

                <h3>{meeting.title}</h3>

                <p>{meeting.date}</p>

                <div className="details">

                  <span>

                    <FiClock />

                    {meeting.duration}

                  </span>

                  <span>

                    <FiUsers />

                    {meeting.participants.length}

                  </span>

                </div>

              </div>

            </div>

            <div className="right">

              <button
                className="join-btn"
                onClick={() => navigate(`/meeting/${meeting.roomId}`)}
              >

                <FiRefreshCw />

                Join Again

              </button>

              <button className="delete-btn">

                <FiTrash2 />

              </button>

            </div>

          </div>

        ))}

      </div>

    </div>

  );

}

export default History;