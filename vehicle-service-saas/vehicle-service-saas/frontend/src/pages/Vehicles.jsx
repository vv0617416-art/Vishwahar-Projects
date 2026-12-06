import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Vehicles.css";

function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [manufacturerFilter, setManufacturerFilter] = useState("");

  const [customerId, setCustomerId] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [mileage, setMileage] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);

  const [uploadingVehicleId, setUploadingVehicleId] =
    useState(null);

  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const [serviceHistory, setServiceHistory] = useState(null);

  const [historyLoading, setHistoryLoading] = useState(false);

  const role = localStorage.getItem("role");
  const userId = localStorage.getItem("user_id");

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await api.get("/vehicles/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setVehicles(response.data);
    } catch (error) {
      console.log(error);
      toast.error("Failed to load vehicles");
    } finally {
      setLoading(false);
    }
  };

  const searchVehicles = async (value) => {
    try {
      setSearch(value);

      if (value.trim() === "") {
        fetchVehicles();
        return;
      }

      const token = localStorage.getItem("token");

      const response = await api.get(
        `/vehicles/search?search=${value}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setVehicles(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const filterManufacturer = async (value) => {
    try {
      setManufacturerFilter(value);

      if (value === "") {
        fetchVehicles();
        return;
      }

      const token = localStorage.getItem("token");

      const response = await api.get(
        `/vehicles/manufacturer/${value}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setVehicles(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const createVehicle = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.post(
        "/vehicles/",
        {
          customer_id:
            role === "customer"
              ? Number(userId)
              : Number(customerId),
          vehicle_number: vehicleNumber,
          manufacturer,
          model,
          year: Number(year),
          mileage: Number(mileage),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Vehicle created successfully");

      resetForm();
      fetchVehicles();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to create vehicle"
      );
    }
  };

  const editVehicle = (vehicle) => {
    setEditingId(vehicle.id);
    setCustomerId(vehicle.customer_id);
    setVehicleNumber(vehicle.vehicle_number);
    setManufacturer(vehicle.manufacturer);
    setModel(vehicle.model);
    setYear(vehicle.year);
    setMileage(vehicle.mileage);

    setIsEditing(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const updateVehicle = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.put(
        `/vehicles/${editingId}`,
        {
          customer_id:
            role === "customer"
              ? Number(userId)
              : Number(customerId),
          vehicle_number: vehicleNumber,
          manufacturer,
          model,
          year: Number(year),
          mileage: Number(mileage),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Vehicle updated successfully");

      resetForm();
      fetchVehicles();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to update vehicle"
      );
    }
  };

  const deleteVehicle = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this vehicle?"
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await api.delete(`/vehicles/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Vehicle deleted successfully");

      fetchVehicles();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to delete vehicle"
      );
    }
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const uploadImage = async (vehicleId) => {
    if (!selectedFile) {
      toast.error("Please select an image");
      return;
    }

    try {
      setUploadingVehicleId(vehicleId);

      const token = localStorage.getItem("token");

      const formData = new FormData();

      formData.append("file", selectedFile);

      const response = await api.post(
        `/vehicles/upload-image/${vehicleId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      toast.success(response.data.message);

      setSelectedFile(null);

      fetchVehicles();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Image upload failed"
      );
    } finally {
      setUploadingVehicleId(null);
    }
  };

  const fetchServiceHistory = async (vehicleId) => {
    try {
      setHistoryLoading(true);

      const token = localStorage.getItem("token");

      const response = await api.get(
        `/vehicles/${vehicleId}/service-history`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setServiceHistory(response.data);

      setShowHistoryModal(true);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        "Failed to load service history"
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  const downloadServiceHistoryPDF = async (vehicleId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get(
        `/pdf/service-history/${vehicleId}`,
        {
          responseType: "blob",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = url;

      link.setAttribute(
        "download",
        `service_history_${vehicleId}.pdf`
      );

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);

      toast.success("PDF downloaded successfully");
    } catch (error) {
      console.log(error);
      toast.error("Failed to download PDF");
    }
  };

  const resetForm = () => {
    setCustomerId("");
    setVehicleNumber("");
    setManufacturer("");
    setModel("");
    setYear("");
    setMileage("");

    setSelectedFile(null);

    setEditingId(null);
    setIsEditing(false);
  };

  if (loading) {
    return <h2 className="loading">Loading Vehicles...</h2>;
  }
    return (
    <>
      <Navbar />

      <div className="vehicles-layout">
        <Sidebar />

        <div className="vehicles-content">
          <h2 className="page-title">Vehicle Management</h2>

          <div className="search-container">
            <input
              type="text"
              placeholder="Search by Vehicle Number..."
              value={search}
              onChange={(e) => searchVehicles(e.target.value)}
              className="search-input"
            />

            <select
              value={manufacturerFilter}
              onChange={(e) => filterManufacturer(e.target.value)}
              className="filter-select"
            >
              <option value="">All Manufacturers</option>
              <option value="Hyundai">Hyundai</option>
              <option value="Honda">Honda</option>
              <option value="Toyota">Toyota</option>
              <option value="Suzuki">Suzuki</option>
              <option value="Kia">Kia</option>
              <option value="Mahindra">Mahindra</option>
              <option value="Tata">Tata</option>
            </select>
          </div>

          <div className="form-card">
            <form
              onSubmit={isEditing ? updateVehicle : createVehicle}
              className="vehicle-form"
            >
              {role !== "customer" && (
                <input
                  type="number"
                  placeholder="Customer ID"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  required
                />
              )}

              <input
                type="text"
                placeholder="Vehicle Number"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                required
              />

              <input
                type="text"
                placeholder="Manufacturer"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                required
              />

              <input
                type="text"
                placeholder="Model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
              />

              <input
                type="number"
                placeholder="Year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
              />

              <input
                type="number"
                placeholder="Mileage"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                required
              />

              <div className="button-group">
                <button
                  type="submit"
                  className="save-btn"
                >
                  {isEditing ? "Update Vehicle" : "Add Vehicle"}
                </button>

                {isEditing && (
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="table-card">
            <div className="table-header">
              <h3>Vehicles</h3>
            </div>

            <table className="vehicles-table">
              <thead>
                <tr>
                  <th>ID</th>
                  {role !== "customer" && <th>Customer ID</th>}
                  <th>Vehicle Number</th>
                  <th>Image</th>
                  <th>Manufacturer</th>
                  <th>Model</th>
                  <th>Year</th>
                  <th>Mileage</th>
                  {role !== "customer" && <th>Upload Image</th>}
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {vehicles.length === 0 ? (
                  <tr>
                    <td
                      colSpan="10"
                      className="no-data"
                    >
                      No Vehicles Found
                    </td>
                  </tr>
                ) : (
                  vehicles.map((vehicle) => (
                    <tr key={vehicle.id}>
                      <td>{vehicle.id}</td>
                      {role !== "customer" && (
                        <td>{vehicle.customer_id}</td>
                      )}
                      <td>{vehicle.vehicle_number}</td>

                      <td>
                        {vehicle.image_url ? (
                          <img
                            src={vehicle.image_url}
                            alt="Vehicle"
                            className="vehicle-image"
                          />
                        ) : (
                          <span>No Image</span>
                        )}
                      </td>

                      <td>{vehicle.manufacturer}</td>
                      <td>{vehicle.model}</td>
                      <td>{vehicle.year}</td>
                      <td>{vehicle.mileage}</td>

                      {role !== "customer" && (
                        <td>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                          />

                          <button
                            className="upload-btn"
                            onClick={() => uploadImage(vehicle.id)}
                            disabled={uploadingVehicleId === vehicle.id}
                          >
                            {uploadingVehicleId === vehicle.id
                              ? "Uploading..."
                              : "Upload"}
                          </button>
                        </td>
                      )}

                      <td>
                        <button
                          className="history-btn"
                          onClick={() => fetchServiceHistory(vehicle.id)}
                        >
                          History
                        </button>

                        {role !== "customer" && (
                          <button
                            className="edit-btn"
                            onClick={() => editVehicle(vehicle)}
                          >
                            Edit
                          </button>
                        )}

                        {role !== "customer" && (
                          <button
                            className="delete-btn"
                            onClick={() => deleteVehicle(vehicle.id)}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {showHistoryModal && serviceHistory && (
            <div className="history-modal-overlay">
              <div className="history-modal">

                <h2>Service History</h2>

                <p><strong>Vehicle:</strong> {serviceHistory.vehicle_number}</p>

                <p><strong>Manufacturer:</strong> {serviceHistory.manufacturer}</p>

                <p><strong>Model:</strong> {serviceHistory.model}</p>

                <p><strong>Total Services:</strong> {serviceHistory.total_services}</p>

                <p><strong>Total Amount:</strong> ₹{serviceHistory.total_amount}</p>

                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Service</th>
                      <th>Status</th>
                      <th>Cost</th>
                    </tr>
                  </thead>

                  <tbody>
                    {serviceHistory.history.map((item) => (
                      <tr key={item.appointment_id}>
                        <td>{new Date(item.appointment_date).toLocaleDateString()}</td>
                        <td>{item.service_type}</td>
                        <td>{item.status}</td>
                        <td>₹{item.actual_cost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <button
                  className="download-btn"
                  onClick={() =>
                    downloadServiceHistoryPDF(serviceHistory.vehicle_id)
                  }
                >
                  Download PDF
                </button>

                <button
                  className="cancel-btn"
                  onClick={() => setShowHistoryModal(false)}
                >
                  Close
                </button>

              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
}

export default Vehicles;