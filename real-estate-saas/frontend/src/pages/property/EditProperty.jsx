import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainLayout from "../../layouts/MainLayout";
import api from "../../api/api";
import { updateProperty } from "../../services/propertyService";

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    address: "",
    city: "",
    monthly_rent: "",
    security_deposit: "",
    bedrooms: "",
    bathrooms: "",
  });

  useEffect(() => {
    loadProperty();
  }, []);

  const loadProperty = async () => {
    try {
      const response = await api.get(`/properties/${id}`);

      setForm(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await updateProperty(id, form);

      alert("Property Updated Successfully");

      navigate("/properties");
    } catch (error) {
      console.error(error);
      alert("Update Failed");
    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Edit Property
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow space-y-4"
      >

        <input
          type="text"
          name="title"
          value={form.title}
          onChange={handleChange}
          className="w-full border p-3 rounded"
          placeholder="Title"
        />

        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          className="w-full border p-3 rounded"
          placeholder="Description"
        />

        <input
          type="text"
          name="address"
          value={form.address}
          onChange={handleChange}
          className="w-full border p-3 rounded"
          placeholder="Address"
        />

        <input
          type="text"
          name="city"
          value={form.city}
          onChange={handleChange}
          className="w-full border p-3 rounded"
          placeholder="City"
        />

        <input
          type="number"
          name="monthly_rent"
          value={form.monthly_rent}
          onChange={handleChange}
          className="w-full border p-3 rounded"
          placeholder="Monthly Rent"
        />

        <input
          type="number"
          name="security_deposit"
          value={form.security_deposit}
          onChange={handleChange}
          className="w-full border p-3 rounded"
          placeholder="Security Deposit"
        />

        <input
          type="number"
          name="bedrooms"
          value={form.bedrooms}
          onChange={handleChange}
          className="w-full border p-3 rounded"
          placeholder="Bedrooms"
        />

        <input
          type="number"
          name="bathrooms"
          value={form.bathrooms}
          onChange={handleChange}
          className="w-full border p-3 rounded"
          placeholder="Bathrooms"
        />

        <button
          className="bg-blue-600 text-white px-6 py-3 rounded"
        >
          Update Property
        </button>

      </form>

    </MainLayout>
  );
};

export default EditProperty;