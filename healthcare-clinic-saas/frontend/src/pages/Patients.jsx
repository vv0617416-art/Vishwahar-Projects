import { useEffect, useState } from "react";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";

function Patients() {
  const [patients, setPatients] = useState([]);

  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    user_id: "",
    date_of_birth: "",
    phone: "",
    address: ""
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await api.get(
        "/patients/all"
      );

      setPatients(response.data);

    } catch (error) {
      console.error(error);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const createPatient = async (e) => {
    e.preventDefault();

    try {
      await api.post(
        "/patients/create",
        {
          user_id: Number(form.user_id),
          date_of_birth:
            form.date_of_birth,
          phone: form.phone,
          address: form.address
        }
      );

      alert("Patient Created");

      setForm({
        user_id: "",
        date_of_birth: "",
        phone: "",
        address: ""
      });

      fetchPatients();

    } catch (error) {
      alert(
        error.response?.data?.detail ||
        "Failed to create patient"
      );
    }
  };

  const deletePatient = async (id) => {
    if (
      !window.confirm(
        "Delete patient?"
      )
    )
      return;

    try {
      await api.delete(
        `/patients/${id}`
      );

      alert("Patient Deleted");

      fetchPatients();

    } catch (error) {
      alert(
        error.response?.data?.detail ||
        "Failed to delete patient"
      );
    }
  };

  const filteredPatients =
    patients.filter((patient) =>
      patient.user_id
        .toString()
        .includes(search) ||
      patient.phone
        .toLowerCase()
        .includes(
          search.toLowerCase()
        ) ||
      patient.address
        .toLowerCase()
        .includes(
          search.toLowerCase()
        )
    );

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 p-8">

        <h1 className="text-5xl font-bold text-blue-600 mb-8">
          Patients
        </h1>

        <div className="bg-white shadow rounded-xl p-6 mb-8 max-w-xl">
          <h2 className="text-xl font-bold mb-4">
            Create Patient
          </h2>

          <form
            onSubmit={createPatient}
            className="space-y-4"
          >
            <input
              type="number"
              name="user_id"
              placeholder="User ID"
              value={form.user_id}
              onChange={handleChange}
              className="w-full border p-2 rounded"
              required
            />

            <input
              type="date"
              name="date_of_birth"
              value={form.date_of_birth}
              onChange={handleChange}
              className="w-full border p-2 rounded"
              required
            />

            <input
              type="text"
              name="phone"
              placeholder="Phone"
              value={form.phone}
              onChange={handleChange}
              className="w-full border p-2 rounded"
              required
            />

            <textarea
              name="address"
              placeholder="Address"
              value={form.address}
              onChange={handleChange}
              className="w-full border p-2 rounded"
              required
            />

            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Create Patient
            </button>
          </form>
        </div>

        <div className="bg-white shadow rounded-xl p-4 mb-6">
          <input
            type="text"
            placeholder="Search by User ID, Phone, Address"
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
            className="w-full border p-2 rounded"
          />
        </div>

        <div className="overflow-x-auto bg-white rounded-xl shadow">
          <table className="w-full">
            <thead className="bg-gray-200">
              <tr>
                <th className="p-3">
                  ID
                </th>

                <th className="p-3">
                  User ID
                </th>

                <th className="p-3">
                  DOB
                </th>

                <th className="p-3">
                  Phone
                </th>

                <th className="p-3">
                  Address
                </th>

                <th className="p-3">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>

              {filteredPatients.length ===
                0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center p-4 text-gray-500"
                  >
                    No patients found
                  </td>
                </tr>
              )}

              {filteredPatients.map(
                (patient) => (
                  <tr
                    key={patient.id}
                    className="border-t"
                  >
                    <td className="p-3">
                      {patient.id}
                    </td>

                    <td className="p-3">
                      {patient.user_id}
                    </td>

                    <td className="p-3">
                      {
                        patient.date_of_birth
                      }
                    </td>

                    <td className="p-3">
                      {patient.phone}
                    </td>

                    <td className="p-3">
                      {patient.address}
                    </td>

                    <td className="p-3">
                      <button
                        onClick={() =>
                          deletePatient(
                            patient.id
                          )
                        }
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              )}

            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}

export default Patients;