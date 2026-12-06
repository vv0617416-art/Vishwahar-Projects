import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function ApiKeys() {
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingKey, setEditingKey] = useState(null);
  const [generatedKey, setGeneratedKey] = useState("");

  const [subscriptions, setSubscriptions] = useState([]);

  const [formData, setFormData] = useState({
    subscription_id: "",
    name: "",
    expires_at: "",
  });

  const [editFormData, setEditFormData] = useState({
    name: "",
    expires_at: "",
  });

  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchApiKeys();
    fetchSubscriptions();
  }, []);

  const getConfig = () => {
    const token = localStorage.getItem("access_token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const fetchApiKeys = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/api-keys/",
        getConfig()
      );

      setApiKeys(response.data);
    } catch (error) {
      console.error("API keys error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load API keys"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const response = await api.get(
        "/subscriptions/",
        getConfig()
      );

      const activeSubscriptions = response.data.filter(
        (subscription) =>
          subscription.status === "ACTIVE"
      );

      setSubscriptions(activeSubscriptions);
    } catch (error) {
      console.error(
        "Subscriptions error:",
        error
      );
    }
  };

  const handleCreateChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleEditChange = (event) => {
    setEditFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const resetCreateForm = () => {
    setFormData({
      subscription_id: "",
      name: "",
      expires_at: "",
    });

    setShowCreateForm(false);
  };

  const closeEditForm = () => {
    setEditingKey(null);

    setEditFormData({
      name: "",
      expires_at: "",
    });
  };

  const handleCreate = async (event) => {
    event.preventDefault();

    try {
      setError("");
      setSuccess("");
      setGeneratedKey("");
      setActionLoading("create");

      const payload = {
        subscription_id: Number(
          formData.subscription_id
        ),
        name: formData.name || null,
        expires_at: formData.expires_at
          ? new Date(formData.expires_at).toISOString()
          : null,
      };

      const response = await api.post(
        "/api-keys/",
        payload,
        getConfig()
      );

      setGeneratedKey(
        response.data.api_key || ""
      );

      setSuccess(
        "API key generated successfully. Copy it now because the full key is shown only after generation."
      );

      resetCreateForm();
      await fetchApiKeys();
    } catch (error) {
      console.error(
        "Create API key error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to generate API key"
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleGetKey = async (keyId) => {
    try {
      setError("");
      setSuccess("");
      setActionLoading(`get-${keyId}`);

      const response = await api.get(
        `/api-keys/${keyId}`,
        getConfig()
      );

      const key = response.data;

      setEditingKey(key);

      setEditFormData({
        name: key.name || "",
        expires_at: key.expires_at
          ? formatDateTimeLocal(key.expires_at)
          : "",
      });
    } catch (error) {
      console.error(
        "Get API key error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to load API key details"
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!editingKey) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setActionLoading(
        `update-${editingKey.id}`
      );

      await api.put(
        `/api-keys/${editingKey.id}`,
        {
          name: editFormData.name || null,
          expires_at: editFormData.expires_at
            ? new Date(
                editFormData.expires_at
              ).toISOString()
            : null,
        },
        getConfig()
      );

      setSuccess(
        "API key updated successfully."
      );

      closeEditForm();
      await fetchApiKeys();
    } catch (error) {
      console.error(
        "Update API key error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to update API key"
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleRevoke = async (keyId) => {
    const confirmed = window.confirm(
      "Are you sure you want to revoke this API key?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setActionLoading(
        `revoke-${keyId}`
      );

      await api.post(
        `/api-keys/${keyId}/revoke`,
        {},
        getConfig()
      );

      setSuccess(
        "API key revoked successfully."
      );

      await fetchApiKeys();
    } catch (error) {
      console.error(
        "Revoke API key error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to revoke API key"
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleRegenerate = async (keyId) => {
    const confirmed = window.confirm(
      "Regenerating this API key will revoke the current key and create a new one. Continue?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setGeneratedKey("");
      setActionLoading(
        `regenerate-${keyId}`
      );

      const response = await api.post(
        `/api-keys/${keyId}/regenerate`,
        {},
        getConfig()
      );

      setGeneratedKey(
        response.data.api_key || ""
      );

      setSuccess(
        "API key regenerated successfully. Copy the new key now."
      );

      await fetchApiKeys();
    } catch (error) {
      console.error(
        "Regenerate API key error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to regenerate API key"
      );
    } finally {
      setActionLoading(null);
    }
  };

  const copyGeneratedKey = async () => {
    if (!generatedKey) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        generatedKey
      );

      setSuccess(
        "API key copied to clipboard."
      );
    } catch (error) {
      console.error(
        "Copy key error:",
        error
      );

      setError(
        "Failed to copy API key."
      );
    }
  };

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    return new Date(date).toLocaleString();
  };

  const formatDateTimeLocal = (date) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    const year = parsedDate.getFullYear();
    const month = String(
      parsedDate.getMonth() + 1
    ).padStart(2, "0");
    const day = String(
      parsedDate.getDate()
    ).padStart(2, "0");
    const hours = String(
      parsedDate.getHours()
    ).padStart(2, "0");
    const minutes = String(
      parsedDate.getMinutes()
    ).padStart(2, "0");

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[400px] items-center justify-center">
          <p className="text-slate-500">
            Loading API keys...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            API Keys
          </h1>

          <p className="mt-2 text-slate-500">
            Generate and manage your API keys.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setSuccess("");
            setGeneratedKey("");

            setShowCreateForm(
              !showCreateForm
            );

            closeEditForm();
          }}
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          {showCreateForm
            ? "Cancel"
            : "+ Generate API Key"}
        </button>
      </div>

      {/* Success */}
      {success && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
          {success}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Generated Key */}
      {generatedKey && (
        <div className="mb-8 rounded-2xl border border-yellow-200 bg-yellow-50 p-6">
          <h2 className="text-lg font-bold text-yellow-900">
            Your New API Key
          </h2>

          <p className="mt-2 text-sm text-yellow-800">
            Copy this key now. The complete API key
            will not be displayed again.
          </p>

          <div className="mt-4 flex flex-col gap-3 md:flex-row">
            <input
              type="text"
              value={generatedKey}
              readOnly
              className="min-w-0 flex-1 rounded-lg border border-yellow-300 bg-white px-4 py-3 font-mono text-sm text-slate-800 outline-none"
            />

            <button
              type="button"
              onClick={copyGeneratedKey}
              className="rounded-lg bg-yellow-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-yellow-700"
            >
              Copy Key
            </button>
          </div>
        </div>
      )}

      {/* Create Form */}
      {showCreateForm && (
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Generate API Key
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Generate a key for one of your active
            subscriptions.
          </p>

          <form
            onSubmit={handleCreate}
            className="mt-6"
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Subscription */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Active Subscription
                </label>

                <select
                  name="subscription_id"
                  value={
                    formData.subscription_id
                  }
                  onChange={handleCreateChange}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">
                    Select Subscription
                  </option>

                  {subscriptions.map(
                    (subscription) => (
                      <option
                        key={subscription.id}
                        value={subscription.id}
                      >
                        Subscription #
                        {subscription.id}{" "}
                        - API #
                        {subscription.api_id}
                      </option>
                    )
                  )}
                </select>

                {subscriptions.length === 0 && (
                  <p className="mt-2 text-xs text-red-500">
                    No active subscriptions found.
                  </p>
                )}
              </div>

              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Key Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleCreateChange}
                  maxLength={100}
                  placeholder="Production Key"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Expiry */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Expiry Date
                </label>

                <input
                  type="datetime-local"
                  name="expires_at"
                  value={formData.expires_at}
                  onChange={handleCreateChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={
                actionLoading === "create" ||
                subscriptions.length === 0
              }
              className="mt-6 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {actionLoading === "create"
                ? "Generating..."
                : "Generate API Key"}
            </button>
          </form>
        </div>
      )}

      {/* Edit Form */}
      {editingKey && (
        <div className="mb-8 rounded-2xl border border-blue-200 bg-blue-50 p-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Update API Key
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Key #{editingKey.id}
              </p>
            </div>

            <button
              type="button"
              onClick={closeEditForm}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>

          <form
            onSubmit={handleUpdate}
            className="mt-6"
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Key Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={editFormData.name}
                  onChange={handleEditChange}
                  maxLength={100}
                  placeholder="Production Key"
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Expiry */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Expiry Date
                </label>

                <input
                  type="datetime-local"
                  name="expires_at"
                  value={
                    editFormData.expires_at
                  }
                  onChange={handleEditChange}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={
                actionLoading ===
                `update-${editingKey.id}`
              }
              className="mt-6 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {actionLoading ===
              `update-${editingKey.id}`
                ? "Updating..."
                : "Update API Key"}
            </button>
          </form>
        </div>
      )}

      {/* Summary */}
      <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">
            Total Keys
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {apiKeys.length}
          </p>
        </div>

        <div className="rounded-2xl border border-green-200 bg-green-50 p-6">
          <p className="text-sm text-green-700">
            Active Keys
          </p>

          <p className="mt-2 text-3xl font-bold text-green-800">
            {
              apiKeys.filter(
                (key) => key.is_active
              ).length
            }
          </p>
        </div>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm text-red-700">
            Revoked Keys
          </p>

          <p className="mt-2 text-3xl font-bold text-red-800">
            {
              apiKeys.filter(
                (key) => !key.is_active
              ).length
            }
          </p>
        </div>
      </div>

      {/* API Keys List */}
      {apiKeys.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            No API Keys Found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Generate your first API key to access
            subscribed APIs.
          </p>

          <button
            type="button"
            onClick={() =>
              setShowCreateForm(true)
            }
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Generate API Key
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {apiKeys.map((key) => (
            <div
              key={key.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                {/* Key Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-lg font-bold text-slate-900">
                      {key.name ||
                        `API Key #${key.id}`}
                    </h2>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        key.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {key.is_active
                        ? "ACTIVE"
                        : "REVOKED"}
                    </span>
                  </div>

                  <div className="mt-5">
                    <p className="text-xs text-slate-500">
                      API Key Prefix
                    </p>

                    <code className="mt-1 inline-block rounded-lg bg-slate-100 px-3 py-2 font-mono text-sm font-semibold text-slate-800">
                      {key.key_prefix}••••••••
                    </code>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        Key ID
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        #{key.id}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Subscription
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        #{key.subscription_id}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Created
                      </p>

                      <p className="mt-1 text-sm text-slate-700">
                        {formatDate(
                          key.created_at
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Expires
                      </p>

                      <p className="mt-1 text-sm text-slate-700">
                        {formatDate(
                          key.expires_at
                        )}
                      </p>
                    </div>
                  </div>

                  {key.last_used_at && (
                    <p className="mt-4 text-xs text-slate-500">
                      Last used:{" "}
                      {formatDate(
                        key.last_used_at
                      )}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 lg:w-36">
                  <button
                    type="button"
                    onClick={() =>
                      handleGetKey(key.id)
                    }
                    disabled={
                      actionLoading ===
                      `get-${key.id}`
                    }
                    className="rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading ===
                    `get-${key.id}`
                      ? "Loading..."
                      : "Edit"}
                  </button>

                  {key.is_active && (
                    <button
                      type="button"
                      onClick={() =>
                        handleRevoke(key.id)
                      }
                      disabled={
                        actionLoading ===
                        `revoke-${key.id}`
                      }
                      className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {actionLoading ===
                      `revoke-${key.id}`
                        ? "Revoking..."
                        : "Revoke"}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      handleRegenerate(key.id)
                    }
                    disabled={
                      actionLoading ===
                      `regenerate-${key.id}`
                    }
                    className="rounded-lg border border-purple-200 px-4 py-2.5 text-sm font-semibold text-purple-600 transition hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading ===
                    `regenerate-${key.id}`
                      ? "Generating..."
                      : "Regenerate"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default ApiKeys;