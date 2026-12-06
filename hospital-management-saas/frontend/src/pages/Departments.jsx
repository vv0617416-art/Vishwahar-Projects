import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreateDepartmentModal from "../components/CreateDepartmentModal";

function Departments() {

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);

  const fetchDepartments = async () => {
    try {

      setLoading(true);

      const res = await api.get("/departments");

      setDepartments(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load departments"
      );

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleEdit = (department) => {
    setEditingDepartment(department);
    setShowCreateModal(true);
  };

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this department?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/departments/${id}`);

      toast.success(
        "Department deleted successfully"
      );

      fetchDepartments();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to delete department"
      );

    }

  };

  const handleClose = () => {
    setEditingDepartment(null);
    setShowCreateModal(false);
  };

  const filteredDepartments = departments.filter(
    (department) =>
      department.department_name
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >

        <h2>Departments</h2>

        <button
          onClick={() => {
            setEditingDepartment(null);
            setShowCreateModal(true);
          }}
          style={{
            padding: "10px 18px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          + Add Department
        </button>

      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "20px",
        }}
      >

        <input
          type="text"
          placeholder="Search Department..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          style={{
            width: "300px",
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
        />

        <button
          onClick={fetchDepartments}
          style={{
            background: "#16a34a",
            color: "#fff",
            border: "none",
            padding: "10px 18px",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Refresh
        </button>

      </div>

      <table
        border="1"
        cellPadding="10"
        width="100%"
        style={{
          borderCollapse: "collapse",
          background: "#fff",
        }}
      >

        <thead>

          <tr>

            <th>#</th>

            <th>Department Name</th>

            <th>Actions</th>

          </tr>

        </thead>

        <tbody>

          {loading ? (

            <tr>
              <td
                colSpan="3"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                Loading...
              </td>
            </tr>

          ) : filteredDepartments.length > 0 ? (

            filteredDepartments.map((department, index) => (

              <tr key={department.id}>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {index + 1}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {department.department_name}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >

                  <button
                    onClick={() =>
                      handleEdit(department)
                    }
                    style={{
                      background: "orange",
                      color: "white",
                      border: "none",
                      padding: "6px 12px",
                      marginRight: "10px",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      handleDelete(department.id)
                    }
                    style={{
                      background: "red",
                      color: "white",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>

                </td>

              </tr>

            ))

          ) : (

            <tr>

              <td
                colSpan="3"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                No departments found
              </td>

            </tr>

          )}

        </tbody>

      </table>

      <CreateDepartmentModal
        show={showCreateModal}
        onClose={handleClose}
        fetchDepartments={fetchDepartments}
        editingDepartment={editingDepartment}
      />

    </div>
  );
}

export default Departments;