import { useEffect, useState } from "react";
import { Plus, Pencil, X } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

function PolicyPlans() {

  const [policies, setPolicies] = useState([]);

  const [showModal, setShowModal] = useState(false);

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    policy_name: "",
    category: "",
    premium_amount: "",
    coverage_amount: "",
    duration: ""
  });


  // ============================================================
  // GET POLICY PLANS
  // ============================================================

  const fetchPolicies = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await api.get("/policies/");

      setPolicies(response.data);

    } catch (error) {

      console.error(error);

      setError(
        error.response?.data?.detail ||
        "Failed to load policy plans"
      );

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {

    fetchPolicies();

  }, []);


  // ============================================================
  // FORM INPUT
  // ============================================================

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });

  };


  // ============================================================
  // OPEN CREATE
  // ============================================================

  const openCreateModal = () => {

    setEditingId(null);

    setFormData({
      policy_name: "",
      category: "",
      premium_amount: "",
      coverage_amount: "",
      duration: ""
    });

    setError("");

    setShowModal(true);

  };


  // ============================================================
  // OPEN EDIT
  // ============================================================

  const openEditModal = (policy) => {

    setEditingId(policy.id);

    setFormData({
      policy_name: policy.policy_name,
      category: policy.category,
      premium_amount: policy.premium_amount,
      coverage_amount: policy.coverage_amount,
      duration: policy.duration
    });

    setError("");

    setShowModal(true);

  };


  // ============================================================
  // CREATE / UPDATE
  // ============================================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      setError("");

      const payload = {
        policy_name: formData.policy_name,
        category: formData.category,
        premium_amount: Number(
          formData.premium_amount
        ),
        coverage_amount: Number(
          formData.coverage_amount
        ),
        duration: Number(
          formData.duration
        )
      };


      if (editingId) {

        await api.put(
          `/policies/${editingId}`,
          payload
        );

      } else {

        await api.post(
          "/policies/",
          payload
        );

      }


      setShowModal(false);

      setEditingId(null);

      await fetchPolicies();

    } catch (error) {

      console.error(error);

      setError(
        error.response?.data?.detail ||
        "Failed to save policy plan"
      );

    }

  };


  return (

    <div className="app-layout">

      <Sidebar />

      <div className="main-area">

        <Navbar />

        <main className="dashboard">

          {/* PAGE HEADER */}

          <div className="page-heading policy-header">

            <div>

              <h1>Policy Plans</h1>

              <p>
                Manage insurance policy plans
              </p>

            </div>

            <button
              className="primary-btn"
              onClick={openCreateModal}
            >
              <Plus size={18} />

              Create Policy Plan
            </button>

          </div>


          {/* ERROR */}

          {error && !showModal && (

            <div className="error-box">
              {error}
            </div>

          )}


          {/* TABLE */}

          <div className="table-container">

            {loading ? (

              <div className="empty-state">
                Loading policy plans...
              </div>

            ) : policies.length === 0 ? (

              <div className="empty-state">
                No policy plans found.
              </div>

            ) : (

              <table>

                <thead>

                  <tr>

                    <th>ID</th>

                    <th>Policy Name</th>

                    <th>Category</th>

                    <th>Premium</th>

                    <th>Coverage</th>

                    <th>Duration</th>

                    <th>Action</th>

                  </tr>

                </thead>

                <tbody>

                  {policies.map((policy) => (

                    <tr key={policy.id}>

                      <td>
                        #{policy.id}
                      </td>

                      <td>
                        <strong>
                          {policy.policy_name}
                        </strong>
                      </td>

                      <td>
                        <span className="category-badge">
                          {policy.category}
                        </span>
                      </td>

                      <td>
                        ₹{policy.premium_amount}
                      </td>

                      <td>
                        ₹{policy.coverage_amount}
                      </td>

                      <td>
                        {policy.duration} months
                      </td>

                      <td>

                        <button
                          className="icon-btn"
                          onClick={() =>
                            openEditModal(policy)
                          }
                          title="Edit"
                        >
                          <Pencil size={17} />
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            )}

          </div>

        </main>

      </div>


      {/* ======================================================
          MODAL
      ====================================================== */}

      {showModal && (

        <div className="modal-overlay">

          <div className="modal">

            <div className="modal-header">

              <div>

                <h2>
                  {editingId
                    ? "Edit Policy Plan"
                    : "Create Policy Plan"}
                </h2>

                <p>
                  Enter insurance policy details
                </p>

              </div>

              <button
                className="close-btn"
                onClick={() =>
                  setShowModal(false)
                }
              >
                <X size={20} />
              </button>

            </div>


            <form onSubmit={handleSubmit}>

              <div className="form-group">

                <label>
                  Policy Name
                </label>

                <input
                  type="text"
                  name="policy_name"
                  placeholder="Health Insurance"
                  value={formData.policy_name}
                  onChange={handleChange}
                  required
                />

              </div>


              <div className="form-group">

                <label>
                  Category
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select Category
                  </option>

                  <option value="Health">
                    Health
                  </option>

                  <option value="Vehicle">
                    Vehicle
                  </option>

                  <option value="Life">
                    Life
                  </option>

                  <option value="Travel">
                    Travel
                  </option>

                  <option value="Home">
                    Home
                  </option>

                </select>

              </div>


              <div className="form-row">

                <div className="form-group">

                  <label>
                    Premium Amount
                  </label>

                  <input
                    type="number"
                    name="premium_amount"
                    placeholder="12000"
                    min="1"
                    value={
                      formData.premium_amount
                    }
                    onChange={handleChange}
                    required
                  />

                </div>


                <div className="form-group">

                  <label>
                    Coverage Amount
                  </label>

                  <input
                    type="number"
                    name="coverage_amount"
                    placeholder="500000"
                    min="1"
                    value={
                      formData.coverage_amount
                    }
                    onChange={handleChange}
                    required
                  />

                </div>

              </div>


              <div className="form-group">

                <label>
                  Duration
                </label>

                <select
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select Duration
                  </option>

                  <option value="6">
                    6 Months
                  </option>

                  <option value="12">
                    12 Months
                  </option>

                  <option value="24">
                    24 Months
                  </option>

                  <option value="36">
                    36 Months
                  </option>

                </select>

              </div>


              {error && (

                <div className="error-box">
                  {error}
                </div>

              )}


              <div className="modal-actions">

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() =>
                    setShowModal(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                >
                  {editingId
                    ? "Update Policy"
                    : "Create Policy"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>

  );
}

export default PolicyPlans;