import { useEffect, useState } from "react";
import api from "../../services/api";

function Events() {
  const [events, setEvents] = useState([]);

  const [formData, setFormData] = useState({
    organization_id: "",
    title: "",
    description: "",
    venue: "",
    event_date: "",
    capacity: "",
    banner_image: "",
    status: "draft",
  });

  const [selectedFile, setSelectedFile] = useState(null);

  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  // =========================================
  // FETCH EVENTS
  // =========================================

  const fetchEvents = async () => {
    try {
      const res = await api.get("/events/");
      setEvents(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  // =========================================
  // HANDLE INPUT
  // =========================================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // =========================================
  // HANDLE IMAGE
  // =========================================

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      setSelectedFile(null);
      return;
    }

    // Allow only images
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      e.target.value = "";
      return;
    }

    // Optional 5 MB limit
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should be less than 5 MB");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  // =========================================
  // CREATE / UPDATE EVENT
  // =========================================

  const createEvent = async (e) => {
    e.preventDefault();

    try {
      let eventResponse;

      // =====================================
      // UPDATE
      // =====================================

      if (editingId) {
        eventResponse = await api.put(
          `/events/${editingId}`,
          formData
        );

        // If a new image was selected
        if (selectedFile) {
          const imageData = new FormData();

          imageData.append("file", selectedFile);

          await api.post(
            `/events/${editingId}/upload-banner`,
            imageData,
            {
              headers: {
                "Content-Type": "multipart/form-data",
              },
            }
          );
        }

        alert("Event Updated Successfully");
      }

      // =====================================
      // CREATE
      // =====================================

      else {
        eventResponse = await api.post(
          "/events/",
          formData
        );

        const createdEvent =
          eventResponse.data;

        // Upload image after event creation
        if (selectedFile) {
          const imageData = new FormData();

          imageData.append(
            "file",
            selectedFile
          );

          await api.post(
            `/events/${createdEvent.id}/upload-banner`,
            imageData,
            {
              headers: {
                "Content-Type":
                  "multipart/form-data",
              },
            }
          );
        }

        alert("Event Created Successfully");
      }

      // =====================================
      // RESET FORM
      // =====================================

      setFormData({
        organization_id: "",
        title: "",
        description: "",
        venue: "",
        event_date: "",
        capacity: "",
        banner_image: "",
        status: "draft",
      });

      setSelectedFile(null);
      setEditingId(null);

      // Reset file input
      const fileInput =
        document.getElementById(
          "event-banner"
        );

      if (fileInput) {
        fileInput.value = "";
      }

      fetchEvents();
    } catch (err) {
      console.log(
        "Event Operation Error:",
        err
      );

      console.log(
        "Backend Response:",
        err.response?.data
      );

      alert(
        err.response?.data?.detail ||
          "Operation Failed"
      );
    }
  };

  // =========================================
  // EDIT EVENT
  // =========================================

  const editEvent = (event) => {
    setEditingId(event.id);

    setFormData({
      organization_id:
        event.organization_id,
      title: event.title,
      description:
        event.description || "",
      venue: event.venue,
      event_date: event.event_date
        ? event.event_date.slice(0, 16)
        : "",
      capacity: event.capacity,
      banner_image:
        event.banner_image || "",
      status: event.status,
    });

    setSelectedFile(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================================
  // DELETE EVENT
  // =========================================

  const deleteEvent = async (id) => {
    if (
      !window.confirm(
        "Delete this event?"
      )
    ) {
      return;
    }

    try {
      await api.delete(`/events/${id}`);

      alert("Event Deleted");

      fetchEvents();
    } catch (err) {
      console.log(err);

      alert(
        err.response?.data?.detail ||
          "Delete Failed"
      );
    }
  };

  // =========================================
  // CANCEL EDIT
  // =========================================

  const cancelEdit = () => {
    setFormData({
      organization_id: "",
      title: "",
      description: "",
      venue: "",
      event_date: "",
      capacity: "",
      banner_image: "",
      status: "draft",
    });

    setSelectedFile(null);
    setEditingId(null);

    const fileInput =
      document.getElementById(
        "event-banner"
      );

    if (fileInput) {
      fileInput.value = "";
    }
  };

  return (
    <div>
      {/* =====================================
          PAGE HEADER
      ===================================== */}

      <div
        style={{
          marginBottom: "25px",
        }}
      >
        <h1>
          Events
        </h1>

        <p>
          Create and manage your events
        </p>
      </div>

      {/* =====================================
          CREATE / UPDATE FORM
      ===================================== */}

      <div
        style={{
          background: "#ffffff",
          padding: "25px",
          borderRadius: "12px",
          border: "1px solid #e5e7eb",
          boxShadow:
            "0 4px 12px rgba(0,0,0,0.05)",
          marginBottom: "30px",
          maxWidth: "700px",
        }}
      >
        <h2
          style={{
            marginBottom: "20px",
          }}
        >
          {editingId
            ? "Update Event"
            : "Create Event"}
        </h2>

        <form onSubmit={createEvent}>
          {/* Organization */}

          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <label>
              Organization ID
            </label>

            <input
              type="number"
              name="organization_id"
              placeholder="Organization ID"
              value={
                formData.organization_id
              }
              onChange={handleChange}
              required
            />
          </div>

          {/* Title */}

          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <label>
              Event Title
            </label>

            <input
              type="text"
              name="title"
              placeholder="Enter event title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          {/* Description */}

          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <label>
              Description
            </label>

            <textarea
              name="description"
              placeholder="Enter event description"
              value={
                formData.description
              }
              onChange={handleChange}
              rows="4"
            />
          </div>

          {/* Venue */}

          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <label>
              Venue
            </label>

            <input
              type="text"
              name="venue"
              placeholder="Enter venue"
              value={formData.venue}
              onChange={handleChange}
              required
            />
          </div>

          {/* Date */}

          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <label>
              Event Date
            </label>

            <input
              type="datetime-local"
              name="event_date"
              value={
                formData.event_date
              }
              onChange={handleChange}
              required
            />
          </div>

          {/* Capacity */}

          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <label>
              Capacity
            </label>

            <input
              type="number"
              name="capacity"
              placeholder="Enter capacity"
              value={
                formData.capacity
              }
              onChange={handleChange}
              required
            />
          </div>

          {/* Status */}

          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <label>
              Status
            </label>

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="draft">
                Draft
              </option>

              <option value="active">
                Active
              </option>

              <option value="cancelled">
                Cancelled
              </option>
            </select>
          </div>

          {/* =================================
              BANNER IMAGE
          ================================= */}

          <div
            style={{
              marginBottom: "20px",
            }}
          >
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: "600",
              }}
            >
              Event Banner
            </label>

            <input
              id="event-banner"
              type="file"
              accept="image/*"
              onChange={
                handleFileChange
              }
            />

            {selectedFile && (
              <p
                style={{
                  marginTop: "8px",
                  fontSize: "13px",
                  color: "#2563eb",
                }}
              >
                Selected:{" "}
                {selectedFile.name}
              </p>
            )}

            {/* Existing image */}

            {!selectedFile &&
              formData.banner_image && (
                <div
                  style={{
                    marginTop: "12px",
                  }}
                >
                  <p
                    style={{
                      fontSize: "13px",
                      color: "#6b7280",
                    }}
                  >
                    Current Banner:
                  </p>

                  <img
                    src={
                      formData.banner_image
                    }
                    alt="Event Banner"
                    style={{
                      width: "180px",
                      height: "100px",
                      objectFit: "cover",
                      borderRadius: "8px",
                      border:
                        "1px solid #e5e7eb",
                    }}
                  />
                </div>
              )}
          </div>

          {/* Buttons */}

          <div
            style={{
              display: "flex",
              gap: "10px",
            }}
          >
            <button type="submit">
              {editingId
                ? "Update Event"
                : "Create Event"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                style={{
                  background: "#6b7280",
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* =====================================
          EVENTS TABLE
      ===================================== */}

      <div
        style={{
          marginBottom: "15px",
        }}
      >
        <h2>
          Event List
        </h2>
      </div>

      <table>
        <thead>
          <tr>
            <th>Banner</th>
            <th>ID</th>
            <th>Title</th>
            <th>Venue</th>
            <th>Date</th>
            <th>Capacity</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {events.length === 0 ? (
            <tr>
              <td
                colSpan="8"
                style={{
                  textAlign: "center",
                }}
              >
                No Events Found
              </td>
            </tr>
          ) : (
            events.map((event) => (
              <tr key={event.id}>
                {/* Banner */}

                <td>
                  {event.banner_image ? (
                    <img
                      src={
                        event.banner_image
                      }
                      alt={event.title}
                      style={{
                        width: "100px",
                        height: "60px",
                        objectFit: "cover",
                        borderRadius: "7px",
                      }}
                    />
                  ) : (
                    <span>
                      No Image
                    </span>
                  )}
                </td>

                <td>
                  {event.id}
                </td>

                <td>
                  {event.title}
                </td>

                <td>
                  {event.venue}
                </td>

                <td>
                  {event.event_date}
                </td>

                <td>
                  {event.capacity}
                </td>

                <td>
                  <span
                    style={{
                      padding:
                        "5px 10px",
                      borderRadius:
                        "20px",
                      fontSize:
                        "12px",
                      fontWeight:
                        "600",
                      background:
                        event.status ===
                        "active"
                          ? "#dcfce7"
                          : event.status ===
                            "cancelled"
                          ? "#fee2e2"
                          : "#fef3c7",
                      color:
                        event.status ===
                        "active"
                          ? "#166534"
                          : event.status ===
                            "cancelled"
                          ? "#991b1b"
                          : "#92400e",
                    }}
                  >
                    {event.status}
                  </span>
                </td>

                <td>
                  <button
                    onClick={() =>
                      editEvent(event)
                    }
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      deleteEvent(
                        event.id
                      )
                    }
                    style={{
                      marginLeft:
                        "8px",
                      background:
                        "#dc2626",
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Events;