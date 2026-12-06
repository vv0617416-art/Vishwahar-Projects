import { useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function MedicalRecords() {
  const [records, setRecords] = useState([]);

  const [form, setForm] = useState({
    patient_id: "",
    doctor_id: "",
    diagnosis: "",
    notes: ""
  });

  const [searchPatientId, setSearchPatientId] =
    useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const createRecord = async (e) => {
    e.preventDefault();

    try {
      await api.post(
        "/medical-records/create",
        {
          patient_id: Number(form.patient_id),
          doctor_id: Number(form.doctor_id),
          diagnosis: form.diagnosis,
          notes: form.notes
        }
      );

      alert("Medical Record Created");

      setForm({
        patient_id: "",
        doctor_id: "",
        diagnosis: "",
        notes: ""
      });

    } catch (error) {
      alert(
        error.response?.data?.detail ||
        "Failed to create record"
      );
    }
  };

  const searchRecords = async () => {
    if (!searchPatientId) return;

    try {
      const response = await api.get(
        `/medical-records/patient/${searchPatientId}`
      );

      setRecords(response.data);

    } catch (error) {
      console.error(error);
      alert("Failed to load records");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <Navbar />

      <h1 className="text-5xl font-bold text-blue-600 mb-8">
        Medical Records
      </h1>

      <div className="bg-white p-6 rounded-xl shadow mb-8">
        <h2 className="text-2xl font-bold mb-4">
          Create Medical Record
        </h2>

        <form
          onSubmit={createRecord}
          className="grid md:grid-cols-2 gap-4"
        >
          <input
            type="number"
            name="patient_id"
            placeholder="Patient ID"
            value={form.patient_id}
            onChange={handleChange}
            className="border p-3 rounded"
            required
          />

          <input
            type="number"
            name="doctor_id"
            placeholder="Doctor ID"
            value={form.doctor_id}
            onChange={handleChange}
            className="border p-3 rounded"
            required
          />

          <input
            type="text"
            name="diagnosis"
            placeholder="Diagnosis"
            value={form.diagnosis}
            onChange={handleChange}
            className="border p-3 rounded"
            required
          />

          <input
            type="text"
            name="notes"
            placeholder="Notes"
            value={form.notes}
            onChange={handleChange}
            className="border p-3 rounded"
            required
          />

          <button
            type="submit"
            className="bg-blue-600 text-white p-3 rounded hover:bg-blue-700"
          >
            Create Record
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-2xl font-bold mb-4">
          Search Patient Records
        </h2>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            searchRecords();
          }}
          className="flex gap-4 mb-6"
        >
          <input
            type="number"
            placeholder="Patient ID"
            value={searchPatientId}
            onChange={(e) =>
              setSearchPatientId(
                e.target.value
              )
            }
            className="border p-3 rounded w-64"
          />

          <button
            type="submit"
            className="bg-green-600 text-white px-4 rounded hover:bg-green-700"
          >
            Search
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-200">
              <tr>
                <th className="p-3">
                  ID
                </th>

                <th className="p-3">
                  Patient ID
                </th>

                <th className="p-3">
                  Doctor ID
                </th>

                <th className="p-3">
                  Diagnosis
                </th>

                <th className="p-3">
                  Notes
                </th>
              </tr>
            </thead>

            <tbody>

              {records.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center p-6 text-gray-500"
                  >
                    No Medical Records Found
                  </td>
                </tr>
              )}

              {records.map((record) => (
                <tr
                  key={record.id}
                  className="border-t hover:bg-gray-50"
                >
                  <td className="p-3">
                    {record.id}
                  </td>

                  <td className="p-3">
                    {record.patient_id}
                  </td>

                  <td className="p-3">
                    {record.doctor_id}
                  </td>

                  <td className="p-3">
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      {record.diagnosis}
                    </span>
                  </td>

                  <td className="p-3 max-w-xs">
                    {record.notes}
                  </td>
                </tr>
              ))}

            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default MedicalRecords;