import { useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import { createRequest } from "../../services/maintenanceRequestService";

const CreateRequest = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    property_id: "",
    issue_title: "",
    description: "",
    priority: "medium",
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
      await createRequest({
        property_id: Number(formData.property_id),
        issue_title: formData.issue_title,
        description: formData.description,
        priority: formData.priority,
      });

      alert("Maintenance Request Created Successfully");

      navigate("/maintenance-requests");

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to create maintenance request."
      );
    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Create Maintenance Request
      </h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-2xl">

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>

            <label className="block mb-2 font-semibold">
              Property ID
            </label>

            <input
              type="number"
              name="property_id"
              value={formData.property_id}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              placeholder="Enter Property ID"
              required
            />

          </div>

          <div>

            <label className="block mb-2 font-semibold">
              Issue Title
            </label>

            <input
              type="text"
              name="issue_title"
              value={formData.issue_title}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              placeholder="Enter Issue Title"
              required
            />

          </div>

          <div>

            <label className="block mb-2 font-semibold">
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              className="w-full border rounded-lg p-3"
              placeholder="Describe the maintenance issue"
              required
            />

          </div>

          <div>

            <label className="block mb-2 font-semibold">
              Priority
            </label>

            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

          </div>

          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Create Request
          </button>

        </form>

      </div>

    </MainLayout>
  );
};

export default CreateRequest;