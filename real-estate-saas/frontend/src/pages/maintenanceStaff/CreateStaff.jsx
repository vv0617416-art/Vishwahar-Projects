import { useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import { createStaff } from "../../services/maintenanceStaffService";

const CreateStaff = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await createStaff(formData);

      alert("Maintenance Staff Created Successfully");

      navigate("/maintenance-staff");

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to create staff."
      );
    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Create Maintenance Staff
      </h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-xl">

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>
            <label className="block mb-2 font-semibold">
              Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              required
            />
          </div>

          <div>
            <label className="block mb-2 font-semibold">
              Email
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              required
            />
          </div>

          <div>
            <label className="block mb-2 font-semibold">
              Phone
            </label>

            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              required
            />
          </div>

          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Create Staff
          </button>

        </form>

      </div>

    </MainLayout>
  );
};

export default CreateStaff;