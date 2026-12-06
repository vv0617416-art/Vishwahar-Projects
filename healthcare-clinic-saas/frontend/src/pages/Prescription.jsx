import { useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function Prescription() {
  const [prescriptions, setPrescriptions] =
    useState([]);

  const [form, setForm] = useState({
    appointment_id: "",
    medicine_name: "",
    dosage: "",
    instructions: ""
  });

  const [appointmentId, setAppointmentId] =
    useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const createPrescription = async (e) => {
    e.preventDefault();

    try {
      await api.post(
        "/prescriptions/create",
        {
          appointment_id: Number(
            form.appointment_id
          ),
          medicine_name:
            form.medicine_name,
          dosage: form.dosage,
          instructions:
            form.instructions
        }
      );

      alert(
        "Prescription Created"
      );

      setForm({
        appointment_id: "",
        medicine_name: "",
        dosage: "",
        instructions: ""
      });

    } catch (error) {
      alert(
        error.response?.data?.detail ||
        "Failed to create prescription"
      );
    }
  };

  const searchPrescriptions =
    async () => {
      if (!appointmentId) return;

      try {
        const response =
          await api.get(
            `/prescriptions/appointment/${appointmentId}`
          );

        setPrescriptions(
          response.data
        );

      } catch (error) {
        alert(
          "Failed to load prescriptions"
        );
      }
    };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <Navbar />

      <h1 className="text-5xl font-bold text-blue-600 mb-8">
        Prescriptions
      </h1>

      <div className="bg-white p-6 rounded-xl shadow mb-8">
        <h2 className="text-2xl font-bold mb-4">
          Create Prescription
        </h2>

        <form
          onSubmit={
            createPrescription
          }
          className="grid md:grid-cols-2 gap-4"
        >
          <input
            type="number"
            name="appointment_id"
            placeholder="Appointment ID"
            value={
              form.appointment_id
            }
            onChange={handleChange}
            className="border p-3 rounded"
            required
          />

          <input
            type="text"
            name="medicine_name"
            placeholder="Medicine Name"
            value={
              form.medicine_name
            }
            onChange={handleChange}
            className="border p-3 rounded"
            required
          />

          <input
            type="text"
            name="dosage"
            placeholder="Dosage"
            value={form.dosage}
            onChange={handleChange}
            className="border p-3 rounded"
            required
          />

          <input
            type="text"
            name="instructions"
            placeholder="Instructions"
            value={
              form.instructions
            }
            onChange={handleChange}
            className="border p-3 rounded"
            required
          />

          <button
            type="submit"
            className="bg-blue-600 text-white p-3 rounded hover:bg-blue-700"
          >
            Create Prescription
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-2xl font-bold mb-4">
          Search Prescriptions
        </h2>

        <div className="flex gap-4 mb-6">
          <input
            type="number"
            placeholder="Appointment ID"
            value={appointmentId}
            onChange={(e) =>
              setAppointmentId(
                e.target.value
              )
            }
            className="border p-3 rounded w-64"
          />

          <button
            onClick={
              searchPrescriptions
            }
            className="bg-green-600 text-white px-4 rounded"
          >
            Search
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-200">
              <tr>
                <th className="p-3">
                  ID
                </th>
                <th className="p-3">
                  Appointment
                </th>
                <th className="p-3">
                  Medicine
                </th>
                <th className="p-3">
                  Dosage
                </th>
                <th className="p-3">
                  Instructions
                </th>
              </tr>
            </thead>

            <tbody>
              {prescriptions.map(
                (
                  prescription
                ) => (
                  <tr
                    key={
                      prescription.id
                    }
                    className="border-t"
                  >
                    <td className="p-3">
                      {
                        prescription.id
                      }
                    </td>

                    <td className="p-3">
                      {
                        prescription.appointment_id
                      }
                    </td>

                    <td className="p-3">
                      {
                        prescription.medicine_name
                      }
                    </td>

                    <td className="p-3">
                      {
                        prescription.dosage
                      }
                    </td>

                    <td className="p-3">
                      {
                        prescription.instructions
                      }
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

export default Prescription;