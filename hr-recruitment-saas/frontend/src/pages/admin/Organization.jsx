import { useEffect, useState } from "react";
import api from "../../api/axios";

function Organization() {
  const [organization, setOrganization] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // =====================================================
  // LOAD ORGANIZATION
  // =====================================================

  useEffect(() => {
    fetchOrganization();
  }, []);


  const fetchOrganization = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/organizations/my-organization"
      );

      setOrganization(response.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load organization details."
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="info-card">
          <p>Loading organization details...</p>
        </div>
      </div>
    );
  }


  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="dashboard-page">

      {/* PAGE HEADER */}

      <div className="page-header">
        <div>
          <h1>Organization</h1>

          <p>
            View your company organization details.
          </p>
        </div>
      </div>


      {/* ERROR */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}


      {/* ORGANIZATION DETAILS */}

      {organization ? (
        <>
          <h2 className="section-title">
            Company Information
          </h2>

          <div className="organization-details-grid">

            <div className="organization-detail-card">
              <h3>Company Name</h3>

              <p>
                {organization.company_name || "-"}
              </p>
            </div>


            <div className="organization-detail-card">
              <h3>Organization ID</h3>

              <p>
                #{organization.id}
              </p>
            </div>


            <div className="organization-detail-card">
              <h3>Subscription Plan</h3>

              <p>
                {organization.subscription_plan || "-"}
              </p>
            </div>

          </div>
        </>
      ) : (
        !error && (
          <div className="info-card">
            <p>No organization details found.</p>
          </div>
        )
      )}

    </div>
  );
}

export default Organization;