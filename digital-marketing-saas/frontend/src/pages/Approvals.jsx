import { useEffect, useState } from "react";
import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Approvals.css";

function Approvals() {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [rejectId, setRejectId] = useState(null);
  const [comments, setComments] = useState("");

  useEffect(() => {
    loadApprovals();
  }, []);

  const loadApprovals = async () => {
    try {
      const response = await api.get(
        "/campaign-approvals/"
      );

      setApprovals(response.data);

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to load approvals"
      );

    } finally {
      setLoading(false);
    }
  };

  // Approve Campaign
  const approveCampaign = async (approvalId) => {
    if (
      !window.confirm(
        "Are you sure you want to approve this campaign?"
      )
    ) {
      return;
    }

    try {
      await api.put(
        `/campaign-approvals/${approvalId}`,
        {
          status: "Approved",
          comments: "Campaign content approved"
        }
      );

      alert(
        "Campaign approved successfully"
      );

      loadApprovals();

    } catch (error) {
      alert(
        error.response?.data?.detail ||
        "Failed to approve campaign"
      );
    }
  };

  // Reject Campaign
  const rejectCampaign = async (approvalId) => {
    if (!comments.trim()) {
      alert(
        "Comments are required when rejecting"
      );

      return;
    }

    try {
      await api.put(
        `/campaign-approvals/${approvalId}`,
        {
          status: "Rejected",
          comments: comments
        }
      );

      alert(
        "Campaign rejected successfully"
      );

      setRejectId(null);
      setComments("");

      loadApprovals();

    } catch (error) {
      alert(
        error.response?.data?.detail ||
        "Failed to reject campaign"
      );
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar />

        <div className="layout">
          <Sidebar />

          <main className="content">
            <h1>Approvals</h1>
            <p>Loading approvals...</p>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div>

      <Navbar />

      <div className="layout">

        <Sidebar />

        <main className="content">

          {/* Header */}
          <div className="page-header">

            <h1>Campaign Approvals</h1>

          </div>


          {/* No Approvals */}
          {approvals.length === 0 && (

            <div className="empty-box">

              <h2>
                No Campaign Approvals
              </h2>

              <p>
                There are no campaigns waiting
                for your approval.
              </p>

            </div>

          )}


          {/* Approval Cards */}
          <div className="approval-list">

            {approvals.map((approval) => (

              <div
                className="approval-card"
                key={approval.approval_id}
              >

                {/* Campaign Name */}
                <div className="approval-header">

                  <h2>
                    {approval.campaign_name}
                  </h2>

                  <span
                    className={
                      approval.status === "Pending"
                        ? "status pending"
                        : approval.status === "Approved"
                        ? "status approved"
                        : "status rejected"
                    }
                  >
                    {approval.status}
                  </span>

                </div>


                {/* Campaign Details */}
                <div className="approval-details">

                  <div>
                    <strong>
                      Description
                    </strong>

                    <p>
                      {approval.description ||
                        "No description"}
                    </p>
                  </div>


                  <div>
                    <strong>
                      Budget
                    </strong>

                    <p>
                      ₹{approval.budget}
                    </p>
                  </div>


                  <div>
                    <strong>
                      Start Date
                    </strong>

                    <p>
                      {approval.start_date}
                    </p>
                  </div>


                  <div>
                    <strong>
                      End Date
                    </strong>

                    <p>
                      {approval.end_date}
                    </p>
                  </div>

                </div>


                {/* Comments */}
                {approval.comments && (

                  <div className="approval-comments">

                    <strong>
                      Comments
                    </strong>

                    <p>
                      {approval.comments}
                    </p>

                  </div>

                )}


                {/* Pending Actions */}
                {approval.status === "Pending" && (

                  <div className="approval-actions">

                    <button
                      className="approve-btn"
                      onClick={() =>
                        approveCampaign(
                          approval.approval_id
                        )
                      }
                    >
                      Approve
                    </button>


                    <button
                      className="reject-btn"
                      onClick={() => {
                        setRejectId(
                          approval.approval_id
                        );

                        setComments("");
                      }}
                    >
                      Reject
                    </button>

                  </div>

                )}


                {/* Reject Comment Box */}
                {rejectId ===
                  approval.approval_id && (

                  <div className="reject-box">

                    <textarea
                      placeholder="Enter reason for rejection"
                      value={comments}
                      onChange={(e) =>
                        setComments(
                          e.target.value
                        )
                      }
                    />

                    <div>

                      <button
                        className="confirm-reject-btn"
                        onClick={() =>
                          rejectCampaign(
                            approval.approval_id
                          )
                        }
                      >
                        Confirm Reject
                      </button>

                      <button
                        className="cancel-btn"
                        onClick={() => {
                          setRejectId(null);
                          setComments("");
                        }}
                      >
                        Cancel
                      </button>

                    </div>

                  </div>

                )}

              </div>

            ))}

          </div>

        </main>

      </div>

    </div>
  );
}

export default Approvals;