import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

function Renewals() {

  const [renewals, setRenewals] = useState([]);
  const [error, setError] = useState("");

  const getRenewals = async () => {

    try {

      const response = await api.get(
        "/agent/renewals"
      );

      setRenewals(response.data);
      setError("");

    } catch (error) {

      console.log(error);

      setError(
        error.response?.data?.detail ||
        "Failed to load renewals"
      );

    }
  };


  useEffect(() => {

    getRenewals();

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
                Renewals
              </h1>

              <p>
                Track customer policy renewals
              </p>

            </div>

          </div>


          {/* ERROR */}

          {error && (

            <div className="error-box">
              {error}
            </div>

          )}


          {/* TABLE */}

          <div className="table-container">

            {renewals.length === 0 ? (

              <div className="empty-state">

                <RefreshCw size={40} />

                <p>
                  No renewals found
                </p>

              </div>

            ) : (

              <table>

                <thead>

                  <tr>

                    <th>
                      Policy ID
                    </th>

                    <th>
                      Customer
                    </th>

                    <th>
                      Email
                    </th>

                    <th>
                      Policy
                    </th>

                    <th>
                      Category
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
                      Renewal Status
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {renewals.map(
                    (renewal) => (

                      <tr
                        key={
                          renewal.policy_id
                        }
                      >

                        <td>
                          #{renewal.policy_id}
                        </td>

                        <td>
                          {renewal.customer_name}
                        </td>

                        <td>
                          {renewal.customer_email}
                        </td>

                        <td>
                          {renewal.policy_name}
                        </td>

                        <td>
                          {renewal.category}
                        </td>

                        <td>
                          {renewal.start_date}
                        </td>

                        <td>
                          {renewal.expiry_date}
                        </td>

                        <td>
                          {renewal.status}
                        </td>

                        <td>
                          {renewal.renewal_status}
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

export default Renewals;