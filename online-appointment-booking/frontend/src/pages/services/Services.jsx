import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../services/api";

function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const limit = 10;

  const fetchServices = async (
    searchValue = "",
    pageNumber = 1
  ) => {
    try {
      setLoading(true);

      const response = await api.get("/services", {
        params: {
          page: pageNumber,
          limit: limit,
          search: searchValue.trim(),
        },
      });

      setServices(response.data.items || []);
      setPage(response.data.page || pageNumber);
      setTotalPages(response.data.total_pages || 0);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load services"
      );
    } finally {
      setLoading(false);
    }
  };

  // Load services when page opens
  useEffect(() => {
    fetchServices("", 1);
  }, []);

  // Search
  const handleSearch = (e) => {
    e.preventDefault();

    setPage(1);
    fetchServices(search, 1);
  };

  // Clear search
  const handleClear = () => {
    setSearch("");
    setPage(1);
    fetchServices("", 1);
  };

  // Previous page
  const handlePrevious = () => {
    if (page > 1) {
      const previousPage = page - 1;

      setPage(previousPage);
      fetchServices(search, previousPage);
    }
  };

  // Next page
  const handleNext = () => {
    if (page < totalPages) {
      const nextPage = page + 1;

      setPage(nextPage);
      fetchServices(search, nextPage);
    }
  };

  // Page number
  const handlePageChange = (pageNumber) => {
    if (pageNumber === page) {
      return;
    }

    setPage(pageNumber);
    fetchServices(search, pageNumber);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">
            Available Services
          </h1>

          <p className="text-slate-500 mt-2">
            Choose a service and book your appointment
          </p>
        </div>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="flex gap-3 mb-8"
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services..."
            className="flex-1 bg-white border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg disabled:opacity-60"
          >
            Search
          </button>

          {search && (
            <button
              type="button"
              onClick={handleClear}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold px-6 py-3 rounded-lg"
            >
              Clear
            </button>
          )}
        </form>

        {/* Loading */}
        {loading ? (
          <div className="text-center py-10">
            <p className="text-slate-600">
              Loading services...
            </p>
          </div>
        ) : services.length === 0 ? (
          /* No Services */
          <div className="bg-white rounded-xl shadow p-10 text-center">
            <p className="text-slate-500">
              No services found.
            </p>
          </div>
        ) : (
          <>
            {/* Services */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              {services.map((service) => (
                <div
                  key={service.id}
                  className="bg-white rounded-xl shadow hover:shadow-lg transition p-6"
                >

                  {/* Service Name */}
                  <h2 className="text-xl font-bold text-slate-800">
                    {service.name}
                  </h2>

                  {/* Description */}
                  <p className="text-slate-500 mt-3 min-h-[48px]">
                    {service.description ||
                      "No description available"}
                  </p>

                  {/* Price & Duration */}
                  <div className="mt-5 space-y-2">

                    <p className="text-lg font-bold text-blue-600">
                      ₹{Number(service.price).toFixed(2)}
                    </p>

                    <p className="text-sm text-slate-500">
                      Duration: {service.duration_minutes} minutes
                    </p>

                  </div>

                  {/* View Details */}
                  <Link
                    to={`/services/${service.id}`}
                    className="block text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg mt-6"
                  >
                    View Details
                  </Link>

                </div>
              ))}

            </div>

            {/* Pagination */}
            {totalPages > 0 && (
              <div className="flex justify-center items-center gap-2 mt-10">

                {/* Previous */}
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={page === 1 || loading}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                {/* Page Numbers */}
                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((pageNumber) => (
                  <button
                    type="button"
                    key={pageNumber}
                    onClick={() =>
                      handlePageChange(pageNumber)
                    }
                    disabled={loading}
                    className={`px-4 py-2 rounded-lg font-medium ${
                      page === pageNumber
                        ? "bg-blue-600 text-white"
                        : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}

                {/* Next */}
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={
                    page === totalPages || loading
                  }
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>

              </div>
            )}

          </>
        )}

      </div>
    </div>
  );
}

export default Services;