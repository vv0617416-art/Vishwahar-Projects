import { useEffect, useState } from "react";
import { Users } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

function Customers() {

  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState("");

  const getCustomers = async () => {

    try {

      const response = await api.get(
        "/agent/customers"
      );

      setCustomers(response.data);

    } catch (error) {

      console.log(error);

      setError(
        error.response?.data?.detail ||
        "Failed to load customers"
      );

    }

  };


  useEffect(() => {

    getCustomers();

  }, []);


  return (

    <div className="app-layout">

      <Sidebar />

      <div className="main-area">

        <Navbar />

        <main className="dashboard">

          <div className="page-heading">

            <div>

              <h1>
                Customers
              </h1>

              <p>
                View customers assigned to you
              </p>

            </div>

          </div>


          {error && (

            <div className="error-box">
              {error}
            </div>

          )}


          <div className="table-container">

            {customers.length === 0 ? (

              <div className="empty-state">

                <Users size={40} />

                <p>
                  No customers found
                </p>

              </div>

            ) : (

              <table>

                <thead>

                  <tr>

                    <th>
                      ID
                    </th>

                    <th>
                      Name
                    </th>

                    <th>
                      Email
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {customers.map(
                    (customer) => (

                      <tr
                        key={customer.id}
                      >

                        <td>
                          #{customer.id}
                        </td>

                        <td>
                          {customer.name ||
                           customer.full_name ||
                           "-"}
                        </td>

                        <td>
                          {customer.email}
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

export default Customers;