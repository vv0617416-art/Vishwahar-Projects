import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import { getLeaseById } from "../../services/leaseService";

const LeaseDetails = () => {
  const { id } = useParams();

  const [lease, setLease] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLease();
  }, []);

  const loadLease = async () => {
    try {
      const response = await getLeaseById(id);
      setLease(response.data);
    } catch (error) {
      console.error("Failed to load lease", error);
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

  if (!lease) {
    return (
      <MainLayout>
        <h2 className="text-2xl font-bold text-red-600">
          Lease Not Found
        </h2>
      </MainLayout>
    );
  }

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Lease Details
      </h1>

      <div className="bg-white rounded-lg shadow p-6 space-y-4">

        <div>
          <strong>Lease ID :</strong> {lease.id}
        </div>

        <div>
          <strong>Property ID :</strong> {lease.property_id}
        </div>

        <div>
          <strong>Tenant ID :</strong> {lease.tenant_id}
        </div>

        <div>
          <strong>Monthly Rent :</strong> ₹ {lease.monthly_rent}
        </div>

        <div>
          <strong>Start Date :</strong> {lease.start_date}
        </div>

        <div>
          <strong>End Date :</strong> {lease.end_date}
        </div>

        <div>
          <strong>Status :</strong> {lease.status}
        </div>

        <div>
          <strong>Lease Document :</strong>{" "}
          {lease.lease_document_url ? (
            <a
              href={lease.lease_document_url}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 underline"
            >
              View Document
            </a>
          ) : (
            "No Document"
          )}
        </div>

        <div>
          <strong>Created At :</strong>{" "}
          {new Date(lease.created_at).toLocaleString()}
        </div>

      </div>

    </MainLayout>
  );
};

export default LeaseDetails;