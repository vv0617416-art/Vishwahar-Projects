import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../services/api";

function ServiceDetails() {
  const { id } = useParams();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchService = async () => {
    try {
      const response = await api.get(`/services/${id}`);
      setService(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to load service"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchService();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Loading service...</p>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Service not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-3xl mx-auto">

        <div className="bg-white rounded-xl shadow-lg p-8">

          <p className="text-sm text-blue-600 font-semibold mb-2">
            Service Details
          </p>

          <h1 className="text-3xl font-bold text-slate-800">
            {service.name}
          </h1>

          <p className="text-slate-600 mt-4">
            {service.description || "No description available"}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-8">

            <div className="bg-slate-50 rounded-lg p-5">
              <p className="text-sm text-slate-500">
                Price
              </p>

              <p className="text-2xl font-bold text-blue-600 mt-1">
                ₹{Number(service.price).toFixed(2)}
              </p>
            </div>

            <div className="bg-slate-50 rounded-lg p-5">
              <p className="text-sm text-slate-500">
                Duration
              </p>

              <p className="text-2xl font-bold text-slate-800 mt-1">
                {service.duration_minutes} minutes
              </p>
            </div>

          </div>

          <div className="flex gap-4 mt-8">

            <Link
              to={`/book/${service.id}`}
              className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg"
            >
              Book Appointment
            </Link>

            <Link
              to="/services"
              className="px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg"
            >
              Back
            </Link>

          </div>

        </div>

      </div>
    </div>
  );
}

export default ServiceDetails;