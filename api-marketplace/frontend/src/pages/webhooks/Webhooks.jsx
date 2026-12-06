import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function Webhooks() {
  const [webhooks, setWebhooks] = useState([]);
  const [deliveries, setDeliveries] = useState({});

  const [loading, setLoading] = useState(true);
  const [deliveryLoading, setDeliveryLoading] = useState({});
  const [retrying, setRetrying] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingWebhook, setEditingWebhook] = useState(null);

  const [formData, setFormData] = useState({
    api_id: "",
    event_type: "",
    target_url: "",
    is_active: true,
  });

  const token = localStorage.getItem("access_token");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  /* ============================================================
     FETCH WEBHOOKS
  ============================================================ */

  const fetchWebhooks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/webhooks/", {
        headers: authHeaders,
      });

      const webhookList = Array.isArray(response.data)
        ? response.data
        : [];

      setWebhooks(webhookList);

      await fetchDeliveryHistory(webhookList);
    } catch (error) {
      console.error("Webhooks error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load webhooks"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ============================================================
     FETCH SINGLE WEBHOOK
  ============================================================ */

  const handleGetWebhook = async (webhookId) => {
    try {
      setError("");
      setSuccess("");
      setActionLoading(`get-${webhookId}`);

      const response = await api.get(
        `/webhooks/${webhookId}`,
        {
          headers: authHeaders,
        }
      );

      const webhook = response.data;

      setEditingWebhook(webhook);

      setFormData({
        api_id: webhook.api_id || "",
        event_type: webhook.event_type || "",
        target_url: webhook.target_url || "",
        is_active:
          webhook.is_active !== false,
      });

      setShowForm(true);
    } catch (error) {
      console.error("Get webhook error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load webhook details"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ============================================================
     FETCH DELIVERY HISTORY
  ============================================================ */

  const fetchDeliveryHistory = async (
    webhookList = webhooks
  ) => {
    const deliveryMap = {};

    for (const webhook of webhookList) {
      try {
        setDeliveryLoading((previous) => ({
          ...previous,
          [webhook.id]: true,
        }));

        const response = await api.get(
          `/webhooks/${webhook.id}/deliveries`,
          {
            headers: authHeaders,
          }
        );

        deliveryMap[webhook.id] = Array.isArray(
          response.data
        )
          ? response.data
          : [];
      } catch (error) {
        console.error(
          `Delivery history error for webhook ${webhook.id}:`,
          error
        );

        deliveryMap[webhook.id] = [];
      } finally {
        setDeliveryLoading((previous) => ({
          ...previous,
          [webhook.id]: false,
        }));
      }
    }

    setDeliveries(deliveryMap);
  };

  /* ============================================================
     CREATE WEBHOOK
  ============================================================ */

  const handleCreate = async (event) => {
    event.preventDefault();

    try {
      setError("");
      setSuccess("");
      setActionLoading("create");

      const payload = {
        api_id: Number(formData.api_id),
        event_type: formData.event_type.trim(),
        target_url: formData.target_url.trim(),
        is_active: formData.is_active,
      };

      await api.post("/webhooks/", payload, {
        headers: authHeaders,
      });

      setSuccess(
        "Webhook created successfully."
      );

      resetForm();
      await fetchWebhooks();
    } catch (error) {
      console.error(
        "Create webhook error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to create webhook"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ============================================================
     UPDATE WEBHOOK
  ============================================================ */

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!editingWebhook) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setActionLoading(
        `update-${editingWebhook.id}`
      );

      const payload = {
        event_type: formData.event_type.trim(),
        target_url: formData.target_url.trim(),
        is_active: formData.is_active,
      };

      await api.put(
        `/webhooks/${editingWebhook.id}`,
        payload,
        {
          headers: authHeaders,
        }
      );

      setSuccess(
        "Webhook updated successfully."
      );

      resetForm();
      await fetchWebhooks();
    } catch (error) {
      console.error(
        "Update webhook error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to update webhook"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ============================================================
     DELETE WEBHOOK
  ============================================================ */

  const handleDelete = async (webhookId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this webhook?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setActionLoading(
        `delete-${webhookId}`
      );

      await api.delete(
        `/webhooks/${webhookId}`,
        {
          headers: authHeaders,
        }
      );

      setSuccess(
        "Webhook deleted successfully."
      );

      await fetchWebhooks();
    } catch (error) {
      console.error(
        "Delete webhook error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to delete webhook"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ============================================================
     RETRY DELIVERY
  ============================================================ */

  const handleRetry = async (deliveryId) => {
    try {
      setRetrying(deliveryId);
      setError("");
      setSuccess("");

      await api.post(
        `/webhooks/deliveries/${deliveryId}/retry`,
        {},
        {
          headers: authHeaders,
        }
      );

      setSuccess(
        `Delivery #${deliveryId} retry initiated successfully.`
      );

      await fetchDeliveryHistory(webhooks);
    } catch (error) {
      console.error(
        "Retry delivery error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to retry webhook delivery"
      );
    } finally {
      setRetrying(null);
    }
  };

  /* ============================================================
     FORM HELPERS
  ============================================================ */

  const resetForm = () => {
    setFormData({
      api_id: "",
      event_type: "",
      target_url: "",
      is_active: true,
    });

    setEditingWebhook(null);
    setShowForm(false);
  };

  const openCreateForm = () => {
    setError("");
    setSuccess("");

    setEditingWebhook(null);

    setFormData({
      api_id: "",
      event_type: "",
      target_url: "",
      is_active: true,
    });

    setShowForm(true);
  };

  const handleFormChange = (event) => {
    const { name, value, type, checked } =
      event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        type === "checkbox" ? checked : value,
    }));
  };

  /* ============================================================
     INITIAL LOAD
  ============================================================ */

  useEffect(() => {
    fetchWebhooks();
  }, []);

  /* ============================================================
     HELPERS
  ============================================================ */

  const getDeliveryStatusClass = (status) => {
    const value = String(
      status || ""
    ).toUpperCase();

    if (value === "DELIVERED") {
      return "bg-green-100 text-green-700";
    }

    if (value === "FAILED") {
      return "bg-red-100 text-red-700";
    }

    if (value === "PENDING") {
      return "bg-yellow-100 text-yellow-700";
    }

    return "bg-slate-100 text-slate-600";
  };

  const getDeliveryStatus = (delivery) => {
    return (
      delivery.status ||
      delivery.delivery_status ||
      "UNKNOWN"
    );
  };

  const getAttemptCount = (delivery) => {
    return (
      delivery.attempts ??
      delivery.attempt_count ??
      delivery.retry_count ??
      0
    );
  };

  const getResponseStatus = (delivery) => {
    return (
      delivery.response_status ??
      delivery.status_code ??
      delivery.response_code ??
      "-"
    );
  };

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm text-slate-500">
              Loading webhooks...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  /* ============================================================
     PAGE
  ============================================================ */

  return (
    <DashboardLayout>
      {/* HEADER */}

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Provider Portal
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Webhooks
          </h1>

          <p className="mt-2 text-slate-500">
            Manage webhook configurations and monitor delivery history.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={fetchWebhooks}
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + Create Webhook
          </button>
        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* SUCCESS */}

      {success && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-700">
            {success}
          </p>
        </div>
      )}

      {/* CREATE / UPDATE FORM */}

      {showForm && (
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {editingWebhook
                  ? "Update Webhook"
                  : "Create Webhook"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {editingWebhook
                  ? `Update webhook #${editingWebhook.id}`
                  : "Configure a webhook for your API events."}
              </p>
            </div>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>

          <form
            onSubmit={
              editingWebhook
                ? handleUpdate
                : handleCreate
            }
            className="mt-6"
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* API ID */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  API ID
                </label>

                <input
                  type="number"
                  name="api_id"
                  value={formData.api_id}
                  onChange={handleFormChange}
                  required
                  disabled={Boolean(
                    editingWebhook
                  )}
                  placeholder="Enter API ID"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                />
              </div>

              {/* EVENT TYPE */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Event Type
                </label>

                <input
                  type="text"
                  name="event_type"
                  value={formData.event_type}
                  onChange={handleFormChange}
                  required
                  placeholder="api.request"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* TARGET URL */}

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Target URL
                </label>

                <input
                  type="url"
                  name="target_url"
                  value={formData.target_url}
                  onChange={handleFormChange}
                  required
                  placeholder="https://example.com/webhook"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* ACTIVE */}

              <div className="md:col-span-2">
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleFormChange}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />

                  <span className="text-sm font-medium text-slate-700">
                    Enable webhook
                  </span>
                </label>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={
                  actionLoading === "create" ||
                  actionLoading ===
                    `update-${editingWebhook?.id}`
                }
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading === "create"
                  ? "Creating..."
                  : actionLoading ===
                    `update-${editingWebhook?.id}`
                  ? "Updating..."
                  : editingWebhook
                  ? "Update Webhook"
                  : "Create Webhook"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SUMMARY */}

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Webhooks
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {webhooks.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Webhook configurations
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Webhooks
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {
              webhooks.filter(
                (webhook) => webhook.is_active
              ).length
            }
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Currently enabled
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Delivered
          </p>

          <h2 className="mt-3 text-3xl font-bold text-blue-600">
            {Object.values(deliveries)
              .flat()
              .filter(
                (delivery) =>
                  String(
                    getDeliveryStatus(
                      delivery
                    )
                  ).toUpperCase() ===
                  "DELIVERED"
              ).length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Successful deliveries
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Failed
          </p>

          <h2 className="mt-3 text-3xl font-bold text-red-600">
            {Object.values(deliveries)
              .flat()
              .filter(
                (delivery) =>
                  String(
                    getDeliveryStatus(
                      delivery
                    )
                  ).toUpperCase() ===
                  "FAILED"
              ).length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Failed deliveries
          </p>
        </div>
      </div>

      {/* NO WEBHOOKS */}

      {webhooks.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-500">
            ⚡
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No Webhooks Found
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            No webhook configurations are available for your APIs.
          </p>

          <button
            type="button"
            onClick={openCreateForm}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Create Webhook
          </button>
        </div>
      ) : (
        /* WEBHOOK LIST */

        <div className="space-y-6">
          {webhooks.map((webhook) => {
            const webhookDeliveries =
              deliveries[webhook.id] || [];

            return (
              <div
                key={webhook.id}
                className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
              >
                {/* Webhook Header */}

                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">
                        ⚡
                      </div>

                      <div>
                        <h2 className="text-xl font-bold text-slate-900">
                          Webhook #{webhook.id}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                          API #{webhook.api_id}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        webhook.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {webhook.is_active
                        ? "ACTIVE"
                        : "INACTIVE"}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        handleGetWebhook(
                          webhook.id
                        )
                      }
                      disabled={
                        actionLoading ===
                        `get-${webhook.id}`
                      }
                      className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                    >
                      {actionLoading ===
                      `get-${webhook.id}`
                        ? "Loading..."
                        : "Edit"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(
                          webhook.id
                        )
                      }
                      disabled={
                        actionLoading ===
                        `delete-${webhook.id}`
                      }
                      className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      {actionLoading ===
                      `delete-${webhook.id}`
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </div>

                {/* Webhook Information */}

                <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-100 pt-6 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Event Type
                    </p>

                    <p className="mt-2 font-semibold text-slate-800">
                      {webhook.event_type ||
                        "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      API ID
                    </p>

                    <p className="mt-2 font-semibold text-slate-800">
                      #{webhook.api_id}
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Target URL
                    </p>

                    <div className="mt-2 break-all rounded-lg bg-slate-50 px-4 py-3 font-mono text-sm text-slate-700">
                      {webhook.target_url ||
                        "-"}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Created
                    </p>

                    <p className="mt-2 text-sm text-slate-700">
                      {webhook.created_at
                        ? new Date(
                            webhook.created_at
                          ).toLocaleString()
                        : "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Webhook Status
                    </p>

                    <p className="mt-2 text-sm font-semibold text-slate-700">
                      {webhook.is_active
                        ? "Enabled"
                        : "Disabled"}
                    </p>
                  </div>
                </div>

                {/* DELIVERY HISTORY */}

                <div className="mt-8 border-t border-slate-100 pt-6">
                  <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        Delivery History
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        Track webhook delivery attempts and retry failed events.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        fetchDeliveryHistory([
                          webhook,
                        ])
                      }
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Refresh History
                    </button>
                  </div>

                  {deliveryLoading[
                    webhook.id
                  ] ? (
                    <div className="rounded-xl bg-slate-50 p-8 text-center">
                      <div className="mx-auto h-7 w-7 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

                      <p className="mt-3 text-sm text-slate-500">
                        Loading delivery history...
                      </p>
                    </div>
                  ) : webhookDeliveries.length ===
                    0 ? (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
                      <p className="text-sm font-medium text-slate-600">
                        No delivery history found.
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Delivery records will appear when webhook events are processed.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-xl border border-slate-200">
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px]">
                          <thead className="border-b border-slate-200 bg-slate-50">
                            <tr>
                              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Delivery
                              </th>

                              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Event ID
                              </th>

                              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Status
                              </th>

                              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Response
                              </th>

                              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Attempts
                              </th>

                              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Action
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-slate-100">
                            {webhookDeliveries.map(
                              (delivery) => {
                                const statusValue =
                                  String(
                                    getDeliveryStatus(
                                      delivery
                                    )
                                  ).toUpperCase();

                                return (
                                  <tr
                                    key={
                                      delivery.id
                                    }
                                    className="hover:bg-slate-50"
                                  >
                                    <td className="px-5 py-4">
                                      <span className="font-semibold text-slate-800">
                                        #
                                        {
                                          delivery.id
                                        }
                                      </span>
                                    </td>

                                    <td className="px-5 py-4">
                                      <span className="font-mono text-xs text-slate-600">
                                        {delivery.event_id ||
                                          "-"}
                                      </span>
                                    </td>

                                    <td className="px-5 py-4">
                                      <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getDeliveryStatusClass(
                                          statusValue
                                        )}`}
                                      >
                                        {
                                          statusValue
                                        }
                                      </span>
                                    </td>

                                    <td className="px-5 py-4">
                                      <span className="text-sm text-slate-700">
                                        {getResponseStatus(
                                          delivery
                                        )}
                                      </span>
                                    </td>

                                    <td className="px-5 py-4">
                                      <span className="text-sm font-semibold text-slate-700">
                                        {getAttemptCount(
                                          delivery
                                        )}
                                      </span>
                                    </td>

                                    <td className="px-5 py-4">
                                      {statusValue ===
                                      "FAILED" ? (
                                        <button
                                          type="button"
                                          disabled={
                                            retrying ===
                                            delivery.id
                                          }
                                          onClick={() =>
                                            handleRetry(
                                              delivery.id
                                            )
                                          }
                                          className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                          {retrying ===
                                          delivery.id
                                            ? "Retrying..."
                                            : "Retry"}
                                        </button>
                                      ) : (
                                        <span className="text-xs text-slate-400">
                                          No action
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              }
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* INFORMATION */}

      <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-6">
        <h3 className="text-sm font-bold text-blue-900">
          Webhook Delivery
        </h3>

        <p className="mt-2 text-sm leading-6 text-blue-700">
          Webhook events are delivered to the configured
          target URL. Delivery attempts, response status
          and failed deliveries are tracked for monitoring
          and retry.
        </p>
      </div>
    </DashboardLayout>
  );
}

export default Webhooks;