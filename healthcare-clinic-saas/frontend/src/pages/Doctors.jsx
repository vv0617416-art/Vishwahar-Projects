import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    user_id: "",
    specialization: "",
    experience_years: "",
    consultation_fee: ""
  });

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await api.get("/doctors/all");
      setDoctors(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to load doctors");
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const createDoctor = async (e) => {
    e.preventDefault();

    try {
      await api.post("/doctors/create", {
        user_id: Number(form.user_id),
        specialization: form.specialization,
        experience_years: Number(form.experience_years),
        consultation_fee: Number(form.consultation_fee)
      });

      alert("Doctor Created");

      setForm({
        user_id: "",
        specialization: "",
        experience_years: "",
        consultation_fee: ""
      });

      fetchDoctors();

    } catch (error) {
      alert(
        error.response?.data?.detail ||
        "Failed to create doctor"
      );
    }
  };

  const deleteDoctor = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this doctor?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/doctors/${id}`);

      alert("Doctor Deleted");

      fetchDoctors();

    } catch (error) {
      alert(
        error.response?.data?.detail ||
        "Failed to delete doctor"
      );
    }
  };

  const filteredDoctors = doctors.filter(
    (doctor) =>
      doctor.specialization
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      String(doctor.user_id).includes(search) ||
      String(doctor.experience_years).includes(search)
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <Navbar />

      <h1 className="text-5xl font-bold text-blue-600 mb-8">
        Doctors
      </h1>

      <div className="bg-white shadow-lg rounded-xl p-6 mb-8">
        <h2 className="text-2xl font-semibold mb-4">
          Create Doctor
        </h2>

        <form
          onSubmit={createDoctor}
          className="grid md:grid-cols-2 gap-4"
        >
          <input
            type="number"
            name="user_id"
            placeholder="User ID"
            value={form.user_id}
            onChange={handleChange}
            className="border p-3 rounded-lg"
            required
          />

          <input
            type="text"
            name="specialization"
            placeholder="Specialization"
            value={form.specialization}
            onChange={handleChange}
            className="border p-3 rounded-lg"
            required
          />

          <input
            type="number"
            name="experience_years"
            placeholder="Experience Years"
            value={form.experience_years}
            onChange={handleChange}
            className="border p-3 rounded-lg"
            required
          />

          <input
            type="number"
            name="consultation_fee"
            placeholder="Consultation Fee"
            value={form.consultation_fee}
            onChange={handleChange}
            className="border p-3 rounded-lg"
            required
          />

          <button
            type="submit"
            className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700"
          >
            Create Doctor
          </button>
        </form>
      </div>

      <div className="bg-white shadow-lg rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
          <h2 className="text-2xl font-semibold">
            Doctor List
          </h2>

          <input
            type="text"
            placeholder="Search by specialization, user id or experience..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className="border p-3 rounded-lg w-full md:w-96"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-600 text-white">
                <th className="p-3 text-left">ID</th>
                <th className="p-3 text-left">User ID</th>
                <th className="p-3 text-left">
                  Specialization
                </th>
                <th className="p-3 text-left">
                  Experience
                </th>
                <th className="p-3 text-left">
                  Consultation Fee
                </th>
                <th className="p-3 text-left">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredDoctors.length > 0 ? (
                filteredDoctors.map((doctor) => (
                  <tr
                    key={doctor.id}
                    className="border-b hover:bg-gray-50 transition"
                  >
                    <td className="p-3">
                      {doctor.id}
                    </td>

                    <td className="p-3">
                      {doctor.user_id}
                    </td>

                    <td className="p-3">
                      {doctor.specialization}
                    </td>

                    <td className="p-3">
                      {doctor.experience_years} Years
                    </td>

                    <td className="p-3 text-green-600 font-semibold">
                      ₹{doctor.consultation_fee}
                    </td>

                    <td className="p-3">
                      <button
                        onClick={() =>
                          deleteDoctor(
                            doctor.id
                          )
                        }
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center p-6 text-gray-500"
                  >
                    No Doctors Found
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>
    </div>
  );
}

export default Doctors;