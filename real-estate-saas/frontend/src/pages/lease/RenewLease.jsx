import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import { renewLease } from "../../services/leaseService";

const RenewLease = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [endDate, setEndDate] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await renewLease(id, {
        end_date: endDate,
      });

      alert("Lease Renewed Successfully");

      navigate("/leases");

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to renew lease."
      );
    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Renew Lease
      </h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-xl">

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>

            <label className="block mb-2 font-semibold">
              New End Date
            </label>

            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border rounded-lg p-3"
              required
            />

          </div>

          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Renew Lease
          </button>

        </form>

      </div>

    </MainLayout>
  );
};

export default RenewLease;