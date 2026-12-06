import { useEffect, useState } from "react";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./SocialAccounts.css";


function SocialAccounts() {

  const [accounts, setAccounts] = useState([]);

  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);


  const [form, setForm] = useState({

    platform: "instagram",

    account_name: "",

    account_id: "",

    access_token: ""

  });


  // =====================================================
  // Load Accounts
  // =====================================================

  useEffect(() => {

    loadAccounts();

  }, []);


  const loadAccounts = async () => {

    try {

      const response = await api.get(
        "/social-accounts/"
      );

      const instagramAccounts =
        response.data.filter(
          (account) =>
            account.platform === "instagram"
        );

      setAccounts(instagramAccounts);

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to load Instagram accounts"
      );

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // Handle Input
  // =====================================================

  const handleChange = (event) => {

    setForm({

      ...form,

      [event.target.name]:
        event.target.value

    });

  };


  // =====================================================
  // Connect Instagram
  // =====================================================

  const connectInstagram = async (event) => {

    event.preventDefault();

    setSaving(true);

    try {

      await api.post(
        "/social-accounts/",
        form
      );

      alert(
        "Instagram account connected successfully"
      );


      setForm({

        platform: "instagram",

        account_name: "",

        account_id: "",

        access_token: ""

      });

      setShowForm(false);

      loadAccounts();

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to connect Instagram account"
      );

    } finally {

      setSaving(false);

    }

  };


  // =====================================================
  // Loading
  // =====================================================

  if (loading) {

    return (

      <div>

        <Navbar />

        <div className="layout">

          <Sidebar />

          <main className="content">

            <h1>
              Instagram Account
            </h1>

            <p>
              Loading...
            </p>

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


          {/* =================================================
              Header
          ================================================= */}

          <div className="page-header">

            <div>

              <h1>
                Instagram Account
              </h1>

              <p>
                Connect and manage your Instagram account
              </p>

            </div>


            <button
              className="instagram-btn"
              onClick={() =>
                setShowForm(!showForm)
              }
            >

              {showForm
                ? "Close"
                : "+ Add Instagram Account"}

            </button>

          </div>


          {/* =================================================
              Connect Form
          ================================================= */}

          {showForm && (

            <div className="instagram-form">

              <h2>
                Connect Instagram Account
              </h2>

              <form
                onSubmit={connectInstagram}
              >


                {/* Account Name */}

                <div className="form-group">

                  <label>
                    Account Name
                  </label>

                  <input
                    type="text"
                    name="account_name"
                    placeholder="Example: vish_wa3904"
                    value={
                      form.account_name
                    }
                    onChange={handleChange}
                    required
                  />

                </div>


                {/* Account ID */}

                <div className="form-group">

                  <label>
                    Instagram Account ID
                  </label>

                  <input
                    type="text"
                    name="account_id"
                    placeholder="Enter Instagram account ID"
                    value={
                      form.account_id
                    }
                    onChange={handleChange}
                    required
                  />

                </div>


                {/* Access Token */}

                <div className="form-group">

                  <label>
                    Access Token
                  </label>

                  <input
                    type="password"
                    name="access_token"
                    placeholder="Enter access token"
                    value={
                      form.access_token
                    }
                    onChange={handleChange}
                    required
                  />

                </div>


                {/* Buttons */}

                <div className="form-actions">

                  <button
                    type="submit"
                    className="instagram-btn"
                    disabled={saving}
                  >

                    {saving
                      ? "Connecting..."
                      : "Connect Instagram"}

                  </button>


                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => {

                      setShowForm(false);

                      setForm({

                        platform: "instagram",

                        account_name: "",

                        account_id: "",

                        access_token: ""

                      });

                    }}
                  >

                    Cancel

                  </button>

                </div>

              </form>

            </div>

          )}


          {/* =================================================
              No Account
          ================================================= */}

          {accounts.length === 0 && !showForm && (

            <div className="connect-box">

              <div className="instagram-icon">
                ◎
              </div>

              <h2>
                No Instagram account connected
              </h2>

              <p>
                Connect an Instagram account to
                create and publish social posts.
              </p>

              <button
                className="instagram-btn"
                onClick={() =>
                  setShowForm(true)
                }
              >
                + Add Instagram Account
              </button>

            </div>

          )}


          {/* =================================================
              Connected Accounts
          ================================================= */}

          {accounts.length > 0 && (

            <div className="instagram-card">

              <h2>
                Connected Instagram Accounts
              </h2>


              {accounts.map((account) => (

                <div
                  className="account-item"
                  key={account.id}
                >

                  <div className="instagram-icon">
                    ◎
                  </div>


                  <div className="instagram-info">

                    <h3>
                      {account.account_name}
                    </h3>


                    {/* Account ID */}

                    <p>
                      Account ID:{" "}
                      {account.account_id || "-"}
                    </p>


                    {/* Connection Status */}

                    <span className="connected-status">
                      Connected
                    </span>


                    {/* Token Expiry */}

                    <p>
                      Token Expiry:{" "}
                      {account.token_expiry
                        ? new Date(
                            account.token_expiry
                          ).toLocaleString()
                        : "Managed by Buffer"}
                    </p>


                    {/* Connected Time */}

                    <p className="connected-time">

                      Connected at:{" "}

                      {account.connected_at
                        ? new Date(
                            account.connected_at
                          ).toLocaleString()
                        : "-"}

                    </p>

                  </div>

                </div>

              ))}

            </div>

          )}

        </main>

      </div>

    </div>

  );

}


export default SocialAccounts;