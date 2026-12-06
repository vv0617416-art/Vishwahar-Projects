import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./ServiceCenters.css";

function ServiceCenters() {
  const [serviceCenters, setServiceCenters] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchServiceCenters();
  }, []);

  const fetchServiceCenters = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await api.get("/service-centers/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setServiceCenters(response.data);
    } catch (error) {
      console.log(error);
      toast.error("Failed to load service centers");
    } finally {
      setLoading(false);
    }
  };

  const createServiceCenter = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.post(
        "/service-centers/",
        {
          name,
          address,
          phone,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Service Center created successfully");

      resetForm();
      fetchServiceCenters();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to create service center"
      );
    }
  };

  const editServiceCenter = (center) => {
    setEditingId(center.id);
    setName(center.name);
    setAddress(center.address);
    setPhone(center.phone);

    setIsEditing(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const updateServiceCenter = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.put(
        `/service-centers/${editingId}`,
        {
          name,
          address,
          phone,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Service Center updated successfully");

      resetForm();
      fetchServiceCenters();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to update service center"
      );
    }
  };

  const deleteServiceCenter = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this service center?"
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await api.delete(`/service-centers/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Service Center deleted successfully");

      fetchServiceCenters();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to delete service center"
      );
    }
  };

  const resetForm = () => {
    setName("");
    setAddress("");
    setPhone("");
    setEditingId(null);
    setIsEditing(false);
  };

  const filteredCenters = serviceCenters.filter(
    (center) =>
      center.name.toLowerCase().includes(search.toLowerCase()) ||
      center.address.toLowerCase().includes(search.toLowerCase()) ||
      center.phone.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <h2 className="loading">Loading Service Centers...</h2>;
  }
    return (
    <>
      <Navbar />

      <div className="service-centers-layout">
        <Sidebar />

        <div className="service-centers-content">
          <h2 className="page-title">Service Center Management</h2>

          <div className="form-card">
            <form
              onSubmit={
                isEditing
                  ? updateServiceCenter
                  : createServiceCenter
              }
              className="service-center-form"
            >
              <input
                type="text"
                placeholder="Service Center Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <input
                type="text"
                placeholder="Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />

              <input
                type="text"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />

              <div className="button-group">
                <button
                  type="submit"
                  className="save-btn"
                >
                  {isEditing
                    ? "Update Service Center"
                    : "Add Service Center"}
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
              <h3>Service Centers</h3>

              <input
                type="text"
                placeholder="Search..."
                className="search-box"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />
            </div>

            <table className="service-centers-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Address</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCenters.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="no-data"
                    >
                      No Service Centers Found
                    </td>
                  </tr>
                ) : (
                  filteredCenters.map((center) => (
                    <tr key={center.id}>
                      <td>{center.id}</td>
                      <td>{center.name}</td>
                      <td>{center.address}</td>
                      <td>{center.phone}</td>

                      <td>
                        <button
                          className="edit-btn"
                          onClick={() =>
                            editServiceCenter(center)
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() =>
                            deleteServiceCenter(center.id)
                          }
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
        </div>
      </div>
    </>
  );
}

export default ServiceCenters;