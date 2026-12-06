import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./SpareParts.css";

function SpareParts() {
  const [spareParts, setSpareParts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [serviceCenterId, setServiceCenterId] = useState("");
  const [partName, setPartName] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [minimumStock, setMinimumStock] = useState("");
  const [price, setPrice] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchSpareParts();
  }, []);

  const fetchSpareParts = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await api.get("/spare-parts/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSpareParts(response.data);
    } catch (error) {
      console.log(error);
      toast.error("Failed to load spare parts");
    } finally {
      setLoading(false);
    }
  };

  const createSparePart = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.post(
        "/spare-parts/",
        {
          service_center_id: Number(serviceCenterId),
          part_name: partName,
          stock_quantity: Number(stockQuantity),
          minimum_stock: Number(minimumStock),
          price: Number(price),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Spare Part created successfully");

      resetForm();
      fetchSpareParts();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to create spare part"
      );
    }
  };

  const editSparePart = (part) => {
    setEditingId(part.id);
    setServiceCenterId(part.service_center_id);
    setPartName(part.part_name);
    setStockQuantity(part.stock_quantity);
    setMinimumStock(part.minimum_stock);
    setPrice(part.price);

    setIsEditing(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const updateSparePart = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.put(
        `/spare-parts/${editingId}`,
        {
          service_center_id: Number(serviceCenterId),
          part_name: partName,
          stock_quantity: Number(stockQuantity),
          minimum_stock: Number(minimumStock),
          price: Number(price),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Spare Part updated successfully");

      resetForm();
      fetchSpareParts();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to update spare part"
      );
    }
  };

  const deleteSparePart = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this spare part?"
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await api.delete(`/spare-parts/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Spare Part deleted successfully");

      fetchSpareParts();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to delete spare part"
      );
    }
  };

  const resetForm = () => {
    setServiceCenterId("");
    setPartName("");
    setStockQuantity("");
    setMinimumStock("");
    setPrice("");
    setEditingId(null);
    setIsEditing(false);
  };

  const filteredSpareParts = spareParts.filter(
    (part) =>
      part.part_name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      part.service_center_id
        .toString()
        .includes(search)
  );

  if (loading) {
    return (
      <h2 className="loading">
        Loading Spare Parts...
      </h2>
    );
  }
    return (
    <>
      <Navbar />

      <div className="spareparts-layout">
        <Sidebar />

        <div className="spareparts-content">
          <h2 className="page-title">Spare Parts Management</h2>

          <div className="form-card">
            <form
              onSubmit={isEditing ? updateSparePart : createSparePart}
              className="sparepart-form"
            >
              <input
                type="number"
                placeholder="Service Center ID"
                value={serviceCenterId}
                onChange={(e) => setServiceCenterId(e.target.value)}
                required
              />

              <input
                type="text"
                placeholder="Part Name"
                value={partName}
                onChange={(e) => setPartName(e.target.value)}
                required
              />

              <input
                type="number"
                placeholder="Stock Quantity"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                required
              />

              <input
                type="number"
                placeholder="Minimum Stock"
                value={minimumStock}
                onChange={(e) => setMinimumStock(e.target.value)}
                required
              />

              <input
                type="number"
                placeholder="Price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />

              <div className="button-group">
                <button
                  type="submit"
                  className="save-btn"
                >
                  {isEditing
                    ? "Update Spare Part"
                    : "Add Spare Part"}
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
              <h3>Spare Parts</h3>

              <input
                type="text"
                placeholder="Search..."
                className="search-box"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <table className="spareparts-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Service Center ID</th>
                  <th>Part Name</th>
                  <th>Stock Quantity</th>
                  <th>Minimum Stock</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSpareParts.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="no-data">
                      No Spare Parts Found
                    </td>
                  </tr>
                ) : (
                  filteredSpareParts.map((part) => (
                    <tr key={part.id}>
                      <td>{part.id}</td>
                      <td>{part.service_center_id}</td>
                      <td>{part.part_name}</td>
                      <td>{part.stock_quantity}</td>
                      <td>{part.minimum_stock}</td>
                      <td>{part.price}</td>

                      <td>
                        {part.stock_quantity <= part.minimum_stock ? (
                          <span style={{ color: "red", fontWeight: "bold" }}>
                            Low Stock
                          </span>
                        ) : (
                          <span style={{ color: "green", fontWeight: "bold" }}>
                            In Stock
                          </span>
                        )}
                      </td>

                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => editSparePart(part)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => deleteSparePart(part.id)}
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

export default SpareParts;