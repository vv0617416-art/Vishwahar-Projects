import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Plus, Trash2 } from "lucide-react";

import api from "../services/api";

function MedicineDispense() {

  const hospitalId = localStorage.getItem("hospital_id");

  const [dispenseList, setDispenseList] = useState([]);

  const [patients, setPatients] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [medicines, setMedicines] = useState([]);

  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    hospital_id: Number(hospitalId),
    patient_id: "",
    prescription_id: "",
    medicine_id: "",
    quantity: 1,
  });

  const fetchDispense = async () => {

    try {

      const res = await api.get("/dispense");

      setDispenseList(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load records"
      );

    }

  };

  const fetchPatients = async () => {

    try {

      const res = await api.get("/patients");

      setPatients(
        res.data.filter(
          (patient) =>
            patient.hospital_id === Number(hospitalId)
        )
      );

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load patients"
      );

    }

  };

  const fetchPrescriptions = async () => {

    try {

      const res = await api.get("/prescriptions");

      setPrescriptions(
        res.data.filter(
          (prescription) =>
            prescription.hospital_id === Number(hospitalId)
        )
      );

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load prescriptions"
      );

    }

  };

  const fetchMedicines = async () => {

    try {

      const res = await api.get("/pharmacy");

      setMedicines(
        res.data.filter(
          (medicine) =>
            medicine.hospital_id === Number(hospitalId)
        )
      );

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load medicines"
      );

    }

  };

  useEffect(() => {

    fetchDispense();
    fetchPatients();
    fetchPrescriptions();
    fetchMedicines();

  }, []);

  const handleChange = (e) => {

    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });

  };

  const handleDelete = async (id) => {

    if (!window.confirm("Delete this record?"))
      return;

    try {

      await api.delete(`/dispense/${id}`);

      toast.success("Record deleted");

      fetchDispense();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Delete failed"
      );

    }

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      await api.post("/dispense", form);

      toast.success(
        "Medicine dispensed successfully"
      );

      setShowModal(false);

      setForm({
        hospital_id: Number(hospitalId),
        patient_id: "",
        prescription_id: "",
        medicine_id: "",
        quantity: 1,
      });

      fetchDispense();
      fetchMedicines();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to dispense medicine"
      );

    }

  };

  return (
    <div>

      <div className="flex justify-between items-center mb-6">

        <h1 className="text-3xl font-bold">
          Medicine Dispense
        </h1>

        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus size={18} />
          Dispense Medicine
        </button>

      </div>

      <table className="w-full bg-white rounded-xl shadow">

        <thead className="bg-gray-100">

          <tr>
            <th className="p-3">ID</th>
            <th className="p-3">Patient</th>
            <th className="p-3">Prescription</th>
            <th className="p-3">Medicine</th>
            <th className="p-3">Quantity</th>
            <th className="p-3">Action</th>
          </tr>

        </thead>

        <tbody>

          {dispenseList.map((item) => (

            <tr
              key={item.id}
              className="border-t"
            >

              <td className="p-3">{item.id}</td>

              <td className="p-3">
                {
                  patients.find(
                    (p) => p.id === item.patient_id
                  )?.full_name
                }
              </td>

              <td className="p-3">
                {
                  prescriptions.find(
                    (p) => p.id === item.prescription_id
                  )?.medicine_name
                }
              </td>

              <td className="p-3">
                {
                  medicines.find(
                    (m) => m.id === item.medicine_id
                  )?.medicine_name
                }
              </td>

              <td className="p-3">
                {item.quantity}
              </td>

              <td className="p-3">

                <button
                  onClick={() =>
                    handleDelete(item.id)
                  }
                  className="text-red-600"
                >
                  <Trash2 size={18} />
                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

      {showModal && (

        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl p-6 w-[450px]"
          >

            <h2 className="text-2xl font-bold mb-4">
              Dispense Medicine
            </h2>

            <select
              name="patient_id"
              value={form.patient_id}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg mb-3"
              required
            >
              <option value="">
                Select Patient
              </option>

              {patients.map((p) => (
                <option
                  key={p.id}
                  value={p.id}
                >
                  {p.full_name}
                </option>
              ))}
            </select>

            <select
              name="prescription_id"
              value={form.prescription_id}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg mb-3"
              required
            >
              <option value="">
                Select Prescription
              </option>

              {prescriptions.map((p) => (
                <option
                  key={p.id}
                  value={p.id}
                >
                  #{p.id} - {p.medicine_name}
                </option>
              ))}
            </select>

            <select
              name="medicine_id"
              value={form.medicine_id}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg mb-3"
              required
            >
              <option value="">
                Select Medicine
              </option>

              {medicines.map((m) => (
                <option
                  key={m.id}
                  value={m.id}
                >
                  {m.medicine_name} ({m.stock})
                </option>
              ))}
            </select>

            <input
              type="number"
              name="quantity"
              value={form.quantity}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg mb-4"
              min={1}
              required
            />

            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={() =>
                  setShowModal(false)
                }
                className="px-4 py-2 border rounded-lg"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg"
              >
                Dispense
              </button>

            </div>

          </form>

        </div>

      )}

    </div>
  );
}

export default MedicineDispense;