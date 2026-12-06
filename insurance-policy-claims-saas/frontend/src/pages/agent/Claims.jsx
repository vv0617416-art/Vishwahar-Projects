import { useEffect, useState } from "react";
import { FileText } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

function Claims() {

  const [claims, setClaims] = useState([]);
  const [error, setError] = useState("");


  // Get Agent Claims
  const getClaims = async () => {

    try {

      const response = await api.get(
        "/agent/claims"
      );

      setClaims(response.data);
      setError("");

    } catch (error) {

      console.log(error);

      setError(
        error.response?.data?.detail ||
        "Failed to load claims"
      );

    }
  };


  useEffect(() => {

    getClaims();

  }, []);


  return (

    <div className="app-layout">

      <Sidebar />

      <div className="main-area">

        <Navbar />

        <main className="dashboard">

          {/* HEADING */}

          <div className="page-heading">

            <div>

              <h1>
                Claims
              </h1>

              <p>
                View customer insurance claims
              </p>

            </div>

          </div>


          {/* ERROR */}

          {error && (

            <div className="error-box">
              {error}
            </div>

          )}


          {/* CLAIMS TABLE */}

          <div className="table-container">

            {claims.length === 0 ? (

              <div className="empty-state">

                <FileText size={40} />

                <p>
                  No claims found
                </p>

              </div>

            ) : (

              <table>

                <thead>

                  <tr>

                    <th>
                      Claim ID
                    </th>

                    <th>
                      Policy ID
                    </th>

                    <th>
                      Customer ID
                    </th>

                    <th>
                      Claim Reason
                    </th>

                    <th>
                      Claim Amount
                    </th>

                    <th>
                      Status
                    </th>

                    <th>
                      Submitted At
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {claims.map(
                    (claim) => (

                      <tr
                        key={claim.id}
                      >

                        <td>
                          #{claim.id}
                        </td>

                        <td>
                          #{claim.policy_id}
                        </td>

                        <td>
                          #{claim.customer_id}
                        </td>

                        <td>
                          {claim.claim_reason}
                        </td>

                        <td>
                          ₹{claim.claim_amount}
                        </td>

                        <td>
                          {claim.status}
                        </td>

                        <td>
                          {claim.submitted_at}
                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            )}

          </div>

        </main>

      </div>

    </div>

  );
}

export default Claims;