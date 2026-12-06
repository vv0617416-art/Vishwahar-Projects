import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../../layouts/MainLayout";
import { createProperty } from "../../services/propertyService";

const CreateProperty = () => {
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

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await createProperty({
        ...form,
        monthly_rent: Number(form.monthly_rent),
        security_deposit: Number(form.security_deposit),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
      });

      alert("Property Created Successfully");

      navigate("/properties");

    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to create property"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Create Property
      </h1>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow rounded-lg p-6 space-y-4"
      >

        <input
          type="text"
          name="title"
          placeholder="Property Title"
          value={form.title}
          onChange={handleChange}
          className="w-full border rounded p-3"
          required
        />

        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          className="w-full border rounded p-3"
          required
        />

        <input
          type="text"
          name="address"
          placeholder="Address"
          value={form.address}
          onChange={handleChange}
          className="w-full border rounded p-3"
          required
        />

        <input
          type="text"
          name="city"
          placeholder="City"
          value={form.city}
          onChange={handleChange}
          className="w-full border rounded p-3"
          required
        />

        <input
          type="number"
          name="monthly_rent"
          placeholder="Monthly Rent"
          value={form.monthly_rent}
          onChange={handleChange}
          className="w-full border rounded p-3"
          required
        />

        <input
          type="number"
          name="security_deposit"
          placeholder="Security Deposit"
          value={form.security_deposit}
          onChange={handleChange}
          className="w-full border rounded p-3"
          required
        />

        <input
          type="number"
          name="bedrooms"
          placeholder="Bedrooms"
          value={form.bedrooms}
          onChange={handleChange}
          className="w-full border rounded p-3"
          required
        />

        <input
          type="number"
          name="bathrooms"
          placeholder="Bathrooms"
          value={form.bathrooms}
          onChange={handleChange}
          className="w-full border rounded p-3"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700"
        >
          {loading ? "Creating..." : "Create Property"}
        </button>

      </form>

    </MainLayout>
  );
};

export default CreateProperty;