import { useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import { createLease } from "../../services/leaseService";

const CreateLease = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    application_id: "",
    start_date: "",
    end_date: "",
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
      await createLease({
        application_id: Number(formData.application_id),
        start_date: formData.start_date,
        end_date: formData.end_date,
      });

      alert("Lease Created Successfully");

      navigate("/leases");

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to create lease."
      );
    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Create Lease
      </h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-xl">

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>

            <label className="block mb-2 font-semibold">
              Application ID
            </label>

            <input
              type="number"
              name="application_id"
              value={formData.application_id}
              onChange={handleChange}
              placeholder="Enter Approved Application ID"
              className="w-full border rounded-lg p-3"
              required
            />

          </div>

          <div>

            <label className="block mb-2 font-semibold">
              Start Date
            </label>

            <input
              type="date"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              required
            />

          </div>

          <div>

            <label className="block mb-2 font-semibold">
              End Date
            </label>

            <input
              type="date"
              name="end_date"
              value={formData.end_date}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              required
            />

          </div>

          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Create Lease
          </button>

        </form>

      </div>

    </MainLayout>
  );
};

export default CreateLease;