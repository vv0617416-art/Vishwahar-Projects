import { useEffect, useState } from "react";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Campaigns.css";


function Campaigns() {

  const [campaigns, setCampaigns] = useState([]);
  const [clients, setClients] = useState([]);
  const [managers, setManagers] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [selectedFile, setSelectedFile] = useState(null);


  // =====================================================
  // FORM
  // =====================================================

  const [form, setForm] = useState({

    client_id: "",

    marketing_manager_id: "",

    name: "",

    description: "",

    budget: "",

    start_date: "",

    end_date: "",

    status: "Draft"

  });


  // =====================================================
  // LOAD DATA
  // =====================================================

  useEffect(() => {

    loadCampaigns();
    loadClients();
    loadManagers();

  }, []);


  // =====================================================
  // LOAD CAMPAIGNS
  // =====================================================

  const loadCampaigns = async () => {

    try {

      const response = await api.get(
        "/campaigns/"
      );

      setCampaigns(response.data);

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to load campaigns"
      );

    }

  };


  // =====================================================
  // LOAD CLIENTS
  // =====================================================

  const loadClients = async () => {

    try {

      const response = await api.get(
        "/clients/"
      );

      setClients(response.data);

    } catch (error) {

      console.error(error);

    }

  };


  // =====================================================
  // LOAD MARKETING MANAGERS
  // =====================================================

  const loadManagers = async () => {

    try {

      const response = await api.get(
        "/users/"
      );

      const marketingManagers =
        response.data.filter(
          (user) =>
            user.role === "marketing_manager"
        );

      setManagers(marketingManagers);

    } catch (error) {

      console.error(error);

    }

  };


  // =====================================================
  // HANDLE FORM CHANGE
  // =====================================================

  const handleChange = (e) => {

    const {
      name,
      value
    } = e.target;

    setForm({

      ...form,

      [name]: value

    });

  };


  // =====================================================
  // CREATE / UPDATE
  // =====================================================

  const handleSubmit = async (e) => {

    e.preventDefault();


    try {

      const data = {

        client_id:
          Number(form.client_id),

        marketing_manager_id:
          form.marketing_manager_id
            ? Number(form.marketing_manager_id)
            : null,

        name:
          form.name,

        description:
          form.description || null,

        budget:
          Number(form.budget),

        start_date:
          form.start_date,

        end_date:
          form.end_date,

        status:
          form.status

      };


      // =================================================
      // UPDATE
      // =================================================

      if (editId) {

        await api.put(
          `/campaigns/${editId}`,
          data
        );

        alert(
          "Campaign updated successfully"
        );

      }


      // =================================================
      // CREATE
      // =================================================

      else {

        await api.post(
          "/campaigns/",
          data
        );

        alert(
          "Campaign created successfully"
        );

      }


      resetForm();

      loadCampaigns();

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Operation failed"
      );

    }

  };


  // =====================================================
  // EDIT CAMPAIGN
  // =====================================================

  const editCampaign = (campaign) => {

    setForm({

      client_id:
        campaign.client_id || "",

      marketing_manager_id:
        campaign.marketing_manager_id || "",

      name:
        campaign.name || "",

      description:
        campaign.description || "",

      budget:
        campaign.budget || "",

      start_date:
        campaign.start_date || "",

      end_date:
        campaign.end_date || "",

      status:
        campaign.status || "Draft"

    });


    setEditId(
      campaign.id
    );

    setShowForm(true);

  };


  // =====================================================
  // DELETE CAMPAIGN
  // =====================================================

  const deleteCampaign = async (id) => {

    if (
      !window.confirm(
        "Are you sure you want to delete this campaign?"
      )
    ) {

      return;

    }


    try {

      await api.delete(
        `/campaigns/${id}`
      );

      alert(
        "Campaign deleted successfully"
      );

      loadCampaigns();

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to delete campaign"
      );

    }

  };


  // =====================================================
  // UPLOAD CREATIVE
  // =====================================================

  const uploadCreative = async (
    campaignId
  ) => {

    if (!selectedFile) {

      alert(
        "Please select an image first"
      );

      return;

    }


    const formData =
      new FormData();

    formData.append(
      "file",
      selectedFile
    );


    try {

      await api.post(

        `/campaigns/${campaignId}/upload`,

        formData,

        {
          headers: {

            "Content-Type":
              "multipart/form-data"

          }

        }

      );


      alert(
        "Campaign creative uploaded successfully"
      );

      setSelectedFile(null);

      loadCampaigns();

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Image upload failed"
      );

    }

  };


  // =====================================================
  // SEND FOR APPROVAL
  // =====================================================

  const sendForApproval = async (
    campaignId
  ) => {

    try {

      await api.post(
        `/campaign-approvals/${campaignId}/send`
      );

      alert(
        "Campaign sent for approval"
      );

      loadCampaigns();

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to send campaign for approval"
      );

    }

  };


  // =====================================================
  // GET CLIENT
  // =====================================================

  const getClient = (clientId) => {

    return clients.find(
      (client) =>
        client.id === clientId
    );

  };


  // =====================================================
  // GET CLIENT DISPLAY NAME
  // =====================================================

  const getClientName = (clientId) => {

    const client =
      getClient(clientId);


    if (!client) {

      return "Unknown Client";

    }


    const company =
      client.company_name ||
      client.name ||
      "Client";


    const contact =
      client.contact_name;


    if (contact) {

      return `${company} - ${contact}`;

    }


    return company;

  };


  // =====================================================
  // GET MANAGER NAME
  // =====================================================

  const getManagerName = (
    managerId
  ) => {

    if (!managerId) {

      return "Not Assigned";

    }


    const manager =
      managers.find(
        (user) =>
          user.id === managerId
      );


    if (!manager) {

      return "Manager";

    }


    return (
      manager.full_name ||
      manager.name ||
      manager.email
    );

  };


  // =====================================================
  // RESET FORM
  // =====================================================

  const resetForm = () => {

    setForm({

      client_id: "",

      marketing_manager_id: "",

      name: "",

      description: "",

      budget: "",

      start_date: "",

      end_date: "",

      status: "Draft"

    });


    setEditId(null);

    setSelectedFile(null);

    setShowForm(false);

  };


  // =====================================================
  // OPEN CREATE FORM
  // =====================================================

  const openCreateForm = () => {

    setEditId(null);

    setForm({

      client_id: "",

      marketing_manager_id: "",

      name: "",

      description: "",

      budget: "",

      start_date: "",

      end_date: "",

      status: "Draft"

    });

    setShowForm(true);

  };


  // =====================================================
  // UI
  // =====================================================

  return (

    <div>

      <Navbar />


      <div className="layout">

        <Sidebar />


        <main className="content">


          {/* =================================================
              HEADER
          ================================================= */}

          <div className="page-header">

            <div>

              <h1>
                Campaigns
              </h1>

              <p>
                Manage campaigns, clients
                and marketing managers
              </p>

            </div>


            <button
              onClick={
                openCreateForm
              }
            >

              + Add Campaign

            </button>

          </div>


          {/* =================================================
              CREATE / UPDATE FORM
          ================================================= */}

          {showForm && (

            <div className="campaign-form">

              <h2>

                {editId
                  ? "Update Campaign"
                  : "Create Campaign"}

              </h2>


              <form
                onSubmit={
                  handleSubmit
                }
              >


                {/* =================================================
                    CLIENT
                ================================================= */}

                <label>
                  Select Client
                </label>


                <select

                  name="client_id"

                  value={
                    form.client_id
                  }

                  onChange={
                    handleChange
                  }

                  required

                >

                  <option value="">
                    Select Client
                  </option>


                  {clients.map(
                    (client) => (

                      <option

                        key={
                          client.id
                        }

                        value={
                          client.id
                        }

                      >

                        {client.company_name ||
                         client.name ||
                         client.email}

                        {client.contact_name
                          ? ` - ${client.contact_name}`
                          : ""}

                      </option>

                    )
                  )}

                </select>


                {/* =================================================
                    MARKETING MANAGER
                ================================================= */}

                <label>
                  Assign Marketing Manager
                </label>


                <select

                  name="marketing_manager_id"

                  value={
                    form.marketing_manager_id
                  }

                  onChange={
                    handleChange
                  }

                >

                  <option value="">
                    Select Marketing Manager
                  </option>


                  {managers.map(
                    (manager) => (

                      <option

                        key={
                          manager.id
                        }

                        value={
                          manager.id
                        }

                      >

                        {manager.full_name ||
                         manager.name ||
                         manager.email}

                      </option>

                    )
                  )}

                </select>


                {/* =================================================
                    CAMPAIGN NAME
                ================================================= */}

                <label>
                  Campaign Name
                </label>


                <input

                  type="text"

                  name="name"

                  placeholder="Campaign Name"

                  value={
                    form.name
                  }

                  onChange={
                    handleChange
                  }

                  required

                />


                {/* =================================================
                    DESCRIPTION
                ================================================= */}

                <label>
                  Description
                </label>


                <textarea

                  name="description"

                  placeholder="Description"

                  value={
                    form.description
                  }

                  onChange={
                    handleChange
                  }

                />


                {/* =================================================
                    BUDGET
                ================================================= */}

                <label>
                  Budget
                </label>


                <input

                  type="number"

                  name="budget"

                  placeholder="Budget"

                  min="0"

                  value={
                    form.budget
                  }

                  onChange={
                    handleChange
                  }

                  required

                />


                {/* =================================================
                    START DATE
                ================================================= */}

                <label>
                  Start Date
                </label>


                <input

                  type="date"

                  name="start_date"

                  value={
                    form.start_date
                  }

                  onChange={
                    handleChange
                  }

                  required

                />


                {/* =================================================
                    END DATE
                ================================================= */}

                <label>
                  End Date
                </label>


                <input

                  type="date"

                  name="end_date"

                  value={
                    form.end_date
                  }

                  onChange={
                    handleChange
                  }

                  required

                />


                {/* =================================================
                    STATUS - UPDATE ONLY
                ================================================= */}

                {editId && (

                  <>

                    <label>
                      Status
                    </label>


                    <select

                      name="status"

                      value={
                        form.status
                      }

                      onChange={
                        handleChange
                      }

                    >

                      <option value="Draft">
                        Draft
                      </option>

                      <option value="Pending Approval">
                        Pending Approval
                      </option>

                      <option value="Active">
                        Active
                      </option>

                      <option value="Paused">
                        Paused
                      </option>

                      <option value="Completed">
                        Completed
                      </option>

                      <option value="Cancelled">
                        Cancelled
                      </option>

                    </select>

                  </>

                )}


                {/* =================================================
                    FORM BUTTONS
                ================================================= */}

                <div>

                  <button
                    type="submit"
                  >

                    {editId
                      ? "Update Campaign"
                      : "Create Campaign"}

                  </button>


                  <button

                    type="button"

                    onClick={
                      resetForm
                    }

                    style={{
                      marginLeft: "10px",
                      background: "#6b7280"
                    }}

                  >

                    Cancel

                  </button>

                </div>


              </form>

            </div>

          )}


          {/* =================================================
              CAMPAIGN TABLE
          ================================================= */}

          <div className="campaign-table">

            <table>

              <thead>

                <tr>

                  <th>
                    ID
                  </th>

                  <th>
                    Campaign
                  </th>

                  <th>
                    Client
                  </th>

                  <th>
                    Marketing Manager
                  </th>

                  <th>
                    Budget
                  </th>

                  <th>
                    Start Date
                  </th>

                  <th>
                    End Date
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Creative
                  </th>

                  <th>
                    Actions
                  </th>

                </tr>

              </thead>


              <tbody>

                {campaigns.length === 0 ? (

                  <tr>

                    <td
                      colSpan="10"
                      style={{
                        textAlign: "center",
                        padding: "30px"
                      }}
                    >

                      No campaigns found

                    </td>

                  </tr>

                ) : (

                  campaigns.map(
                    (campaign) => (

                      <tr
                        key={
                          campaign.id
                        }
                      >

                        <td>
                          {campaign.id}
                        </td>


                        <td>

                          <strong>
                            {campaign.name}
                          </strong>

                        </td>


                        {/* CLIENT NAME */}

                        <td>

                          {getClientName(
                            campaign.client_id
                          )}

                        </td>


                        {/* MANAGER NAME */}

                        <td>

                          {getManagerName(
                            campaign.marketing_manager_id
                          )}

                        </td>


                        <td>

                          ₹
                          {Number(
                            campaign.budget || 0
                          ).toLocaleString(
                            "en-IN"
                          )}

                        </td>


                        <td>
                          {campaign.start_date}
                        </td>


                        <td>
                          {campaign.end_date}
                        </td>


                        <td>
                          {campaign.status}
                        </td>


                        {/* =================================================
                            CREATIVE
                        ================================================= */}

                        <td>

                          <input

                            type="file"

                            accept="
                              image/jpeg,
                              image/png,
                              image/webp
                            "

                            onChange={
                              (e) =>
                                setSelectedFile(
                                  e.target.files[0]
                                )
                            }

                          />


                          <button

                            onClick={() =>
                              uploadCreative(
                                campaign.id
                              )
                            }

                            style={{
                              background:
                                "#16a34a",
                              marginTop:
                                "5px"
                            }}

                          >

                            Upload

                          </button>


                          {campaign.media_url && (

                            <div
                              style={{
                                marginTop:
                                  "8px"
                              }}
                            >

                              <a
                                href={
                                  campaign.media_url
                                }
                                target="_blank"
                                rel="noreferrer"
                              >

                                View Creative

                              </a>

                            </div>

                          )}

                        </td>


                        {/* =================================================
                            ACTIONS
                        ================================================= */}

                        <td>

                          <button

                            onClick={() =>
                              editCampaign(
                                campaign
                              )
                            }

                            style={{
                              background:
                                "#2563eb",
                              marginRight:
                                "8px"
                            }}

                          >

                            Edit

                          </button>


                          {campaign.status ===
                            "Draft" && (

                            <button

                              onClick={() =>
                                sendForApproval(
                                  campaign.id
                                )
                              }

                              style={{
                                background:
                                  "#f59e0b",
                                marginRight:
                                  "8px"
                              }}

                            >

                              Send Approval

                            </button>

                          )}


                          <button

                            onClick={() =>
                              deleteCampaign(
                                campaign.id
                              )
                            }

                          >

                            Delete

                          </button>

                        </td>

                      </tr>

                    )
                  )

                )}

              </tbody>

            </table>

          </div>


        </main>

      </div>

    </div>

  );

}


export default Campaigns;