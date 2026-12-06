import { useEffect, useState } from "react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

function SellPolicy() {

  const [customers, setCustomers] = useState([]);
  const [policyPlans, setPolicyPlans] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [policyPlanId, setPolicyPlanId] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);


  // =========================================================
  // GET CUSTOMERS AND POLICY PLANS
  // =========================================================

  const getData = async () => {

    try {

      setError("");

      const customersResponse = await api.get(
        "/agent/customers"
      );

      const policyPlansResponse = await api.get(
        "/agent/policy-plans"
      );

      setCustomers(
        customersResponse.data
      );

      setPolicyPlans(
        policyPlansResponse.data
      );

    } catch (error) {

      console.log(error);

      setError(
        error.response?.data?.detail ||
        "Failed to load data"
      );

    }

  };


  useEffect(() => {

    getData();

  }, []);


  // =========================================================
  // SELL POLICY
  // =========================================================

  const sellPolicy = async (e) => {

    e.preventDefault();

    setMessage("");
    setError("");

    if (!customerId) {

      setError(
        "Please select a customer"
      );

      return;
    }

    if (!policyPlanId) {

      setError(
        "Please select a policy plan"
      );

      return;
    }


    try {

      setLoading(true);

      const response = await api.post(
        "/agent/sell-policy",
        null,
        {
          params: {
            customer_id: Number(customerId),
            policy_plan_id: Number(policyPlanId)
          }
        }
      );


      console.log(
        "Policy sold:",
        response.data
      );


      setMessage(
        "Policy sold successfully"
      );


      // Reset selections

      setCustomerId("");
      setPolicyPlanId("");


    } catch (error) {

      console.log(error);

      setError(
        error.response?.data?.detail ||
        "Failed to sell policy"
      );

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="app-layout">

      <Sidebar />


      <div className="main-area">

        <Navbar />


        <main className="dashboard">


          {/* =================================================
              PAGE HEADING
          ================================================= */}

          <div className="page-heading">

            <div>

              <h1>
                Sell Policy
              </h1>

              <p>
                Sell an insurance policy to a customer
              </p>

            </div>

          </div>


          {/* =================================================
              SUCCESS MESSAGE
          ================================================= */}

          {message && (

            <div className="success-box">

              {message}

            </div>

          )}


          {/* =================================================
              ERROR MESSAGE
          ================================================= */}

          {error && (

            <div className="error-box">

              {error}

            </div>

          )}


          {/* =================================================
              SELL POLICY FORM
          ================================================= */}

          <div className="form-container">

            <h2>
              Sell Policy
            </h2>


            <form onSubmit={sellPolicy}>


              {/* CUSTOMER */}

              <div>

                <label>
                  Select Customer
                </label>

                <select
                  value={customerId}
                  onChange={(e) =>
                    setCustomerId(
                      e.target.value
                    )
                  }
                  required
                >

                  <option value="">
                    Select Customer
                  </option>


                  {customers.map(
                    (customer) => (

                      <option
                        key={
                          customer.id ||
                          customer.user_id
                        }
                        value={
                          customer.id ||
                          customer.user_id
                        }
                      >

                        {customer.name ||
                         customer.full_name ||
                         customer.username ||
                         customer.email}

                      </option>

                    )
                  )}

                </select>

              </div>


              {/* POLICY PLAN */}

              <div>

                <label>
                  Select Policy Plan
                </label>

                <select
                  value={policyPlanId}
                  onChange={(e) =>
                    setPolicyPlanId(
                      e.target.value
                    )
                  }
                  required
                >

                  <option value="">
                    Select Policy Plan
                  </option>


                  {policyPlans.map(
                    (plan) => (

                      <option
                        key={
                          plan.id ||
                          plan.policy_plan_id
                        }
                        value={
                          plan.id ||
                          plan.policy_plan_id
                        }
                      >

                        {plan.policy_name ||
                         plan.name ||
                         "Insurance Policy"}

                      </option>

                    )
                  )}

                </select>

              </div>


              {/* SUBMIT */}

              <button
                type="submit"
                className="primary-btn"
                disabled={loading}
              >

                {loading
                  ? "Selling..."
                  : "Sell Policy"}

              </button>


            </form>

          </div>


        </main>

      </div>

    </div>

  );
}

export default SellPolicy;