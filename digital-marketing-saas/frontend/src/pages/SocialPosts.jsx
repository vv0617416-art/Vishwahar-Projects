import { useEffect, useState } from "react";
import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./SocialPosts.css";

function SocialPosts() {
  const [posts, setPosts] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [accounts, setAccounts] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  const [form, setForm] = useState({
    campaign_id: "",
    social_account_id: "",
    content: "",
    media_url: "",
    scheduled_at: "",
  });

  useEffect(() => {
    loadPosts();
    loadCampaigns();
    loadAccounts();
  }, []);

  // =====================================================
  // Load Social Posts
  // =====================================================

  const loadPosts = async () => {
    try {
      const response = await api.get("/social-posts/");
      setPosts(response.data);
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
          "Failed to load social posts"
      );
    }
  };

  // =====================================================
  // Load Campaigns
  // =====================================================

  const loadCampaigns = async () => {
    try {
      const response = await api.get("/campaigns/");
      setCampaigns(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // =====================================================
  // Load Instagram Accounts
  // =====================================================

  const loadAccounts = async () => {
    try {
      const response = await api.get("/social-accounts/");

      const instagramAccounts = response.data.filter(
        (account) =>
          account.platform === "instagram"
      );

      setAccounts(instagramAccounts);
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
          "Failed to load Instagram account"
      );
    }
  };

  // =====================================================
  // Handle Input
  // =====================================================

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // =====================================================
  // Create Instagram Post
  // =====================================================

  const createPost = async (e) => {
    e.preventDefault();

    if (!form.campaign_id) {
      alert("Please select campaign");
      return;
    }

    if (!form.social_account_id) {
      alert("Please select Instagram account");
      return;
    }

    if (!form.content.trim()) {
      alert("Please enter post content");
      return;
    }

    if (!form.media_url) {
      alert("Please enter an image URL");
      return;
    }

    try {
      await api.post("/social-posts/", {
        campaign_id: Number(form.campaign_id),
        social_account_id: Number(
          form.social_account_id
        ),
        content: form.content,
        media_url: form.media_url,
        scheduled_at:
          form.scheduled_at || null,
      });

      alert(
        "Instagram post created successfully"
      );

      resetForm();
      loadPosts();

    } catch (error) {
      console.error(error);

      showError(
        error,
        "Failed to create Instagram post"
      );
    }
  };

  // =====================================================
  // Start Edit
  // =====================================================

  const startEdit = (post) => {
    setEditingPost(post);

    setForm({
      campaign_id: String(
        post.campaign_id
      ),

      social_account_id: String(
        post.social_account_id
      ),

      content: post.content || "",

      media_url: post.media_url || "",

      scheduled_at: post.scheduled_at
        ? new Date(post.scheduled_at)
            .toISOString()
            .slice(0, 16)
        : "",
    });

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================================
  // Update Instagram Post
  // =====================================================

  const updatePost = async (e) => {
    e.preventDefault();

    if (!editingPost) {
      return;
    }

    if (!form.campaign_id) {
      alert("Please select campaign");
      return;
    }

    if (!form.social_account_id) {
      alert("Please select Instagram account");
      return;
    }

    if (!form.content.trim()) {
      alert("Please enter post content");
      return;
    }

    if (!form.media_url) {
      alert("Please enter an image URL");
      return;
    }

    try {
      const response = await api.put(
        `/social-posts/${editingPost.id}`,
        {
          campaign_id: Number(
            form.campaign_id
          ),

          social_account_id: Number(
            form.social_account_id
          ),

          content: form.content,

          media_url: form.media_url,

          scheduled_at:
            form.scheduled_at || null,
        }
      );

      alert(
        response.data?.message ||
          "Instagram post updated successfully"
      );

      resetForm();
      loadPosts();

    } catch (error) {
      console.error(error);

      showError(
        error,
        "Failed to update Instagram post"
      );
    }
  };

  // =====================================================
  // Schedule Instagram Post
  // =====================================================

  const publishPost = async (postId) => {
    if (
      !window.confirm(
        "Are you sure you want to schedule this post on Instagram?"
      )
    ) {
      return;
    }

    try {
      const response = await api.post(
        `/social-posts/${postId}/publish`
      );

      alert(
        response.data?.message ||
          "Instagram post scheduled successfully"
      );

      loadPosts();

    } catch (error) {
      console.error(error);

      showError(
        error,
        "Failed to schedule Instagram post"
      );
    }
  };

  // =====================================================
  // Delete Social Post
  // =====================================================

  const deletePost = async (postId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this post?"
      )
    ) {
      return;
    }

    try {
      const response = await api.delete(
        `/social-posts/${postId}`
      );

      alert(
        response.data?.message ||
          "Social post deleted successfully"
      );

      loadPosts();

    } catch (error) {
      console.error(error);

      showError(
        error,
        "Failed to delete social post"
      );
    }
  };

  // =====================================================
  // Reset Form
  // =====================================================

  const resetForm = () => {
    setForm({
      campaign_id: "",
      social_account_id: "",
      content: "",
      media_url: "",
      scheduled_at: "",
    });

    setEditingPost(null);
    setShowForm(false);
  };

  // =====================================================
  // Error Handler
  // =====================================================

  const showError = (error, defaultMessage) => {
    const detail =
      error.response?.data?.detail;

    if (typeof detail === "object") {
      alert(
        detail.message || defaultMessage
      );
    } else {
      alert(detail || defaultMessage);
    }
  };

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

              <h1>Instagram Posts</h1>

              <p>
                Create, edit and schedule posts
                on Instagram
              </p>

            </div>

            <button
              className="add-post-btn"
              onClick={() => {

                if (editingPost) {
                  resetForm();
                } else {
                  setShowForm(!showForm);
                }

              }}
            >
              {editingPost
                ? "Cancel Edit"
                : "+ Create Instagram Post"}
            </button>

          </div>


          {/* =================================================
              Create / Edit Form
          ================================================= */}

          {showForm && (

            <div className="post-form">

              <h2>
                {editingPost
                  ? "Edit Instagram Post"
                  : "Create Instagram Post"}
              </h2>

              <form
                onSubmit={
                  editingPost
                    ? updatePost
                    : createPost
                }
              >

                {/* Campaign */}

                <label>
                  Campaign
                </label>

                <select
                  name="campaign_id"
                  value={form.campaign_id}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select Campaign
                  </option>

                  {campaigns
                    .filter(
                      (campaign) =>
                        campaign.status ===
                        "Active"
                    )
                    .map((campaign) => (

                      <option
                        key={campaign.id}
                        value={campaign.id}
                      >
                        {campaign.name}
                      </option>

                    ))}

                </select>


                {/* Instagram Account */}

                <label>
                  Instagram Account
                </label>

                <select
                  name="social_account_id"
                  value={
                    form.social_account_id
                  }
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select Instagram Account
                  </option>

                  {accounts.map((account) => (

                    <option
                      key={account.id}
                      value={account.id}
                    >
                      {account.account_name}
                    </option>

                  ))}

                </select>


                {/* Content */}

                <label>
                  Post Content
                </label>

                <textarea
                  name="content"
                  placeholder="Write your Instagram caption..."
                  value={form.content}
                  onChange={handleChange}
                  rows="6"
                  required
                />


                {/* Image URL */}

                <label>
                  Image URL
                </label>

                <input
                  type="url"
                  name="media_url"
                  placeholder="https://example.com/image.jpg"
                  value={form.media_url}
                  onChange={handleChange}
                  required
                />

                <small>
                  Enter a public HTTPS image URL.
                </small>


                {/* Schedule */}

                <label>
                  Schedule Date & Time
                </label>

                <input
                  type="datetime-local"
                  name="scheduled_at"
                  value={
                    form.scheduled_at
                  }
                  onChange={handleChange}
                />

                <small>
                  Leave empty to save as Draft.
                </small>


                {/* Buttons */}

                <div className="form-buttons">

                  <button
                    type="submit"
                    className="create-btn"
                  >
                    {editingPost
                      ? "Save Changes"
                      : "Create Post"}
                  </button>

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>

                </div>

              </form>

            </div>

          )}


          {/* =================================================
              Posts Table
          ================================================= */}

          <div className="posts-table">

            <table>

              <thead>

                <tr>

                  <th>ID</th>

                  <th>Campaign</th>

                  <th>Instagram Account</th>

                  <th>Content</th>

                  <th>Image</th>

                  <th>Scheduled At</th>

                  <th>Status</th>

                  <th>Action</th>

                </tr>

              </thead>


              <tbody>

                {posts.length === 0 ? (

                  <tr>

                    <td
                      colSpan="8"
                      className="no-posts"
                    >
                      No Instagram posts found
                    </td>

                  </tr>

                ) : (

                  posts.map((post) => {

                    const campaign =
                      campaigns.find(
                        (item) =>
                          item.id ===
                          post.campaign_id
                      );

                    const account =
                      accounts.find(
                        (item) =>
                          item.id ===
                          post.social_account_id
                      );

                    return (

                      <tr key={post.id}>

                        <td>
                          {post.id}
                        </td>

                        <td>
                          {campaign?.name ||
                            `Campaign #${post.campaign_id}`}
                        </td>

                        <td>

                          <span className="instagram-badge">

                            {account?.account_name ||
                              `Instagram Account #${post.social_account_id}`}

                          </span>

                        </td>

                        <td className="content-cell">

                          {post.content}

                        </td>

                        <td>

                          {post.media_url ? (

                            <a
                              href={
                                post.media_url
                              }
                              target="_blank"
                              rel="noreferrer"
                            >
                              View Image
                            </a>

                          ) : (
                            "-"
                          )}

                        </td>

                        <td>

                          {post.scheduled_at
                            ? new Date(
                                post.scheduled_at
                              ).toLocaleString()
                            : "-"}

                        </td>

                        <td>

                          <span
                            className={
                              `post-status ${post.status}`
                            }
                          >
                            {post.status}
                          </span>

                        </td>

                        <td>

                          {/* Schedule */}

                          {post.status !==
                            "Published" &&
                            post.status !==
                              "Publishing" &&
                            post.status !==
                              "Scheduled" && (

                              <button
                                className="publish-btn"
                                onClick={() =>
                                  publishPost(
                                    post.id
                                  )
                                }
                              >
                                Schedule
                              </button>

                            )}


                          {/* Edit */}

                          {(post.status ===
                            "Draft" ||
                            post.status ===
                              "Failed") && (

                            <button
                              className="edit-btn"
                              onClick={() =>
                                startEdit(post)
                              }
                            >
                              Edit
                            </button>

                          )}


                          {/* Delete */}

                          {(post.status ===
                            "Draft" ||
                            post.status ===
                              "Failed") && (

                            <button
                              className="delete-btn"
                              onClick={() =>
                                deletePost(
                                  post.id
                                )
                              }
                            >
                              Delete
                            </button>

                          )}


                          {/* Scheduled */}

                          {post.status ===
                            "Scheduled" && (

                            <span className="published-text">
                              Notification Scheduled
                            </span>

                          )}


                          {/* Published */}

                          {post.status ===
                            "Published" && (

                            <span className="published-text">
                              Published
                            </span>

                          )}

                        </td>

                      </tr>

                    );

                  })

                )}

              </tbody>

            </table>

          </div>

        </main>

      </div>

    </div>
  );
}

export default SocialPosts;