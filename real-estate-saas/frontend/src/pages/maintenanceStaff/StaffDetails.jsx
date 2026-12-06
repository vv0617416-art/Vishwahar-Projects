import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import { getStaffById } from "../../services/maintenanceStaffService";

const StaffDetails = () => {
  const { id } = useParams();

  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStaff();
  }, []);

  const loadStaff = async () => {
    try {
      const response = await getStaffById(id);
      setStaff(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to load staff details.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <h2 className="text-2xl font-bold">
          Loading...
        </h2>
      </MainLayout>
    );
  }

  if (!staff) {
    return (
      <MainLayout>
        <h2 className="text-2xl font-bold text-red-600">
          Staff Not Found
        </h2>
      </MainLayout>
    );
  }

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Staff Details
      </h1>

      <div className="bg-white rounded-lg shadow p-6 space-y-5">

        <div>
          <strong>Staff ID :</strong> {staff.id}
        </div>

        <div>
          <strong>Name :</strong> {staff.name}
        </div>

        <div>
          <strong>Email :</strong> {staff.email}
        </div>

        <div>
          <strong>Phone :</strong> {staff.phone}
        </div>

      </div>

    </MainLayout>
  );
};

export default StaffDetails;