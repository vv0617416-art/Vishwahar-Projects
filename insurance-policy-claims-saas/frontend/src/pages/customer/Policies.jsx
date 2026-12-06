import { useEffect, useState } from "react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";


function Policies() {

  const [policies, setPolicies] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [downloading, setDownloading] = useState(null);


  // =========================================================
  // GET CUSTOMER POLICIES
  // =========================================================

  const getPolicies = async () => {

    try {

      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {

        setError("Please login again.");

        return;
      }


      const response = await fetch(
        "http://127.0.0.1:8000/customer-policies/my-policies",
        {
          method: "GET",

          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`
          }
        }
      );


      if (!response.ok) {

        const errorData =
          await response.json().catch(() => null);

        throw new Error(
          errorData?.detail ||
          "Failed to load policies"
        );
      }


      const data = await response.json();

      setPolicies(data);

    } catch (error) {

      console.log(error);

      setError(
        error.message ||
        "Failed to load policies"
      );

    } finally {

      setLoading(false);

    }

  };


  // =========================================================
  // DOWNLOAD FILE
  // =========================================================

  const downloadFile = async (
    policyId,
    type
  ) => {

    try {

      const token = localStorage.getItem("token");

      if (!token) {

        alert("Please login again.");

        return;
      }


      setDownloading(
        `${type}-${policyId}`
      );


      let url = "";

      let fileName = "";


      // -----------------------------------------------------
      // POLICY CERTIFICATE
      // -----------------------------------------------------

      if (type === "certificate") {

        url =
          `http://127.0.0.1:8000/documents/policy/${policyId}`;

        fileName =
          `policy_certificate_${policyId}.pdf`;

      }


      // -----------------------------------------------------
      // PREMIUM RECEIPT
      // -----------------------------------------------------

      if (type === "receipt") {

        url =
          `http://127.0.0.1:8000/documents/payment/policy/${policyId}`;

        fileName =
          `premium_receipt_${policyId}.pdf`;

      }


      const response = await fetch(
        url,
        {
          method: "GET",

          headers: {
            Accept: "application/pdf",
            Authorization: `Bearer ${token}`
          }
        }
      );


      if (!response.ok) {

        let message =
          "Unable to download file.";

        try {

          const errorData =
            await response.json();

          if (errorData?.detail) {
            message = errorData.detail;
          }

        } catch {
          // Response may be PDF/error text
        }

        throw new Error(message);
      }


      // Convert response to Blob

      const blob =
        await response.blob();


      // Create temporary URL

      const blobUrl =
        window.URL.createObjectURL(blob);


      // Create download link

      const link =
        document.createElement("a");

      link.href = blobUrl;

      link.download = fileName;

      document.body.appendChild(link);

      link.click();


      // Cleanup

      link.remove();

      window.URL.revokeObjectURL(blobUrl);


    } catch (error) {

      console.log(error);

      alert(
        error.message ||
        "Download failed."
      );

    } finally {

      setDownloading(null);

    }

  };


  // =========================================================
  // LOAD POLICIES
  // =========================================================

  useEffect(() => {

    getPolicies();

  }, []);


  // =========================================================
  // PAGE
  // =========================================================

  return (

    <div className="app-layout">


      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <Sidebar />


      {/* =====================================================
          MAIN AREA
      ===================================================== */}

      <div className="main-area">


        {/* ===================================================
            NAVBAR
        =================================================== */}

        <Navbar />


        {/* ===================================================
            CONTENT
        =================================================== */}

        <main className="dashboard">


          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <div className="page-heading">

            <div>

              <h1>
                My Policies
              </h1>

              <p>
                View your insurance policies
              </p>

            </div>

          </div>


          {/* =================================================
              ERROR
          ================================================= */}

          {error && (

            <div className="error-box">

              {error}

            </div>

          )}


          {/* =================================================
              LOADING
          ================================================= */}

          {loading ? (

            <div className="empty-state">

              <p>
                Loading policies...
              </p>

            </div>

          ) : policies.length === 0 ? (


            /* ===============================================
               NO POLICIES
            =============================================== */

            <div className="empty-state">

              <h3>
                No Policies Found
              </h3>

              <p>
                You don't have any insurance policies yet.
              </p>

            </div>

          ) : (


            /* ===============================================
               POLICIES TABLE
            =============================================== */

            <div className="table-container">


              <h2>
                My Policies
              </h2>


              <table>

                <thead>

                  <tr>

                    <th>
                      Policy ID
                    </th>

                    <th>
                      Policy Plan ID
                    </th>

                    <th>
                      Start Date
                    </th>

                    <th>
                      Expiry Date
                    </th>

                    <th>
                      Status
                    </th>

                    <th>
                      Action
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {policies.map(
                    (policy) => (

                      <tr
                        key={policy.id}
                      >


                        {/* POLICY ID */}

                        <td>
                          #{policy.id}
                        </td>


                        {/* POLICY PLAN */}

                        <td>
                          #{policy.policy_plan_id}
                        </td>


                        {/* START DATE */}

                        <td>
                          {policy.start_date}
                        </td>


                        {/* EXPIRY DATE */}

                        <td>
                          {policy.expiry_date}
                        </td>


                        {/* STATUS */}

                        <td>

                          <span>

                            {policy.status}

                          </span>

                        </td>


                        {/* ACTION */}

                        <td>

                          <div
                            style={{
                              display: "flex",
                              gap: "8px",
                              flexWrap: "wrap"
                            }}
                          >


                            {/* =================================
                                DOWNLOAD CERTIFICATE
                            ================================= */}

                            <button
                              type="button"

                              className="primary-btn"

                              disabled={
                                downloading ===
                                `certificate-${policy.id}`
                              }

                              onClick={() =>
                                downloadFile(
                                  policy.id,
                                  "certificate"
                                )
                              }
                            >

                              {downloading ===
                              `certificate-${policy.id}`
                                ? "Downloading..."
                                : "Download Certificate"}

                            </button>


                            {/* =================================
                                DOWNLOAD RECEIPT
                            ================================= */}

                            <button
                              type="button"

                              className="secondary-btn"

                              disabled={
                                downloading ===
                                `receipt-${policy.id}`
                              }

                              onClick={() =>
                                downloadFile(
                                  policy.id,
                                  "receipt"
                                )
                              }
                            >

                              {downloading ===
                              `receipt-${policy.id}`
                                ? "Downloading..."
                                : "Download Receipt"}

                            </button>


                          </div>

                        </td>


                      </tr>

                    )
                  )}

                </tbody>

              </table>


            </div>

          )}


        </main>


      </div>


    </div>

  );

}


export default Policies;