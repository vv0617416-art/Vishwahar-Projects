import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import { createApplication } from "../../services/applicationService";
import { getProperties } from "../../services/propertyService";

const CreateApplication = () => {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);

  const [formData, setFormData] = useState({
    property_id: "",
  });

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      const response = await getProperties();

      const availableProperties = response.data.filter(
        (property) => property.status === "available"
      );

      setProperties(availableProperties);
    } catch (error) {
      console.error("Failed to load properties", error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.property_id) {
      alert("Please select a property.");
      return;
    }

    try {
      await createApplication({
        property_id: Number(formData.property_id),
      });

      alert("Rental Application Submitted Successfully");

      navigate("/applications");
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to submit application."
      );
    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Apply Rental
      </h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-xl">

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>

            <label className="block mb-2 font-semibold">
              Select Property
            </label>

            <select
              name="property_id"
              value={formData.property_id}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              required
            >

              <option value="">
                -- Select Property --
              </option>

              {properties.map((property) => (
                <option
                  key={property.id}
                  value={property.id}
                >
                  {property.title} - {property.city} (₹ {property.monthly_rent})
                </option>
              ))}

            </select>

          </div>

          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Submit Application
          </button>

        </form>

      </div>

    </MainLayout>
  );
};

export default CreateApplication;