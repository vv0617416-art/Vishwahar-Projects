import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { getWorkshops } from "../services/workshop";


const Workshops = () => {
  const navigate = useNavigate();

  const [workshops, setWorkshops] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    loadWorkshops();
  }, []);


  const loadWorkshops = async () => {
    try {
      setLoading(true);

      const data = await getWorkshops();

      setWorkshops(data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load workshops"
      );
    } finally {
      setLoading(false);
    }
  };


  const filteredWorkshops = workshops.filter(
    (workshop) =>
      workshop.title
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      workshop.speaker
        ?.toLowerCase()
        .includes(search.toLowerCase())
  );


  const getStatusClass = (status) => {
    switch (status) {
      case "upcoming":
        return "bg-green-100 text-green-700";

      case "ongoing":
        return "bg-blue-100 text-blue-700";

      case "completed":
        return "bg-gray-100 text-gray-600";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };


  return (
    <div className="min-h-screen bg-gray-100">

      {/* Page Header */}

      <div className="bg-white border-b border-gray-200">

        <div className="max-w-6xl mx-auto px-6 py-8">

          <h1 className="text-3xl font-bold text-gray-900">
            Workshops
          </h1>

          <p className="text-gray-500 mt-2">
            Browse available workshops and register
            for the sessions you are interested in.
          </p>

        </div>

      </div>


      {/* Main Content */}

      <main className="max-w-6xl mx-auto px-6 py-8">

        {/* Search */}

        <div className="bg-white rounded-lg border border-gray-200 p-5 mb-6">

          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search Workshops
          </label>

          <input
            type="text"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search by workshop title or speaker..."
            className="w-full h-11 px-4 border border-gray-300 rounded-md text-sm text-gray-800 placeholder-gray-400"
          />

        </div>


        {/* Loading */}

        {loading && (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">

            <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto" />

            <p className="text-gray-500 text-sm mt-4">
              Loading workshops...
            </p>

          </div>
        )}


        {/* No Workshops */}

        {!loading &&
          filteredWorkshops.length === 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">

              <h3 className="text-lg font-semibold text-gray-800">
                No workshops found
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Try searching with a different keyword.
              </p>

            </div>
          )}


        {/* Workshop List */}

        {!loading &&
          filteredWorkshops.length > 0 && (

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {filteredWorkshops.map(
                (workshop) => (

                  <div
                    key={workshop.id}
                    className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
                  >

                    {/* Card Header */}

                    <div className="p-6 border-b border-gray-100">

                      <div className="flex items-start justify-between gap-4">

                        <div>

                          <h2 className="text-xl font-semibold text-gray-900">
                            {workshop.title}
                          </h2>

                          <p className="text-sm text-gray-500 mt-1">
                            Speaker: {workshop.speaker}
                          </p>

                        </div>


                        <span
                          className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusClass(
                            workshop.status
                          )}`}
                        >
                          {workshop.status}
                        </span>

                      </div>


                      <p className="text-sm text-gray-600 mt-4 leading-6">
                        {workshop.description}
                      </p>

                    </div>


                    {/* Workshop Details */}

                    <div className="p-6">

                      <div className="grid grid-cols-2 gap-y-5 gap-x-6">

                        <div>

                          <p className="text-xs text-gray-500">
                            Date
                          </p>

                          <p className="text-sm font-semibold text-gray-800 mt-1">
                            {workshop.date}
                          </p>

                        </div>


                        <div>

                          <p className="text-xs text-gray-500">
                            Time
                          </p>

                          <p className="text-sm font-semibold text-gray-800 mt-1">
                            {workshop.start_time} -{" "}
                            {workshop.end_time}
                          </p>

                        </div>


                        <div>

                          <p className="text-xs text-gray-500">
                            Price
                          </p>

                          <p className="text-base font-semibold text-gray-900 mt-1">
                            ₹{workshop.price}
                          </p>

                        </div>


                        <div>

                          <p className="text-xs text-gray-500">
                            Available Seats
                          </p>

                          <p className="text-sm font-semibold text-gray-800 mt-1">
                            {workshop.available_seats} /{" "}
                            {workshop.capacity}
                          </p>

                        </div>

                      </div>


                      {/* Seat Progress */}

                      <div className="mt-6">

                        <div className="flex items-center justify-between mb-2">

                          <span className="text-xs text-gray-500">
                            Seat Availability
                          </span>

                          <span className="text-xs font-medium text-gray-600">
                            {workshop.capacity > 0
                              ? Math.round(
                                  (workshop.available_seats /
                                    workshop.capacity) *
                                    100
                                )
                              : 0}
                            %
                          </span>

                        </div>


                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">

                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{
                              width: `${
                                workshop.capacity > 0
                                  ? Math.min(
                                      100,
                                      (workshop.available_seats /
                                        workshop.capacity) *
                                        100
                                    )
                                  : 0
                              }%`,
                            }}
                          />

                        </div>

                      </div>


                      {/* Button */}

                      <button
                        onClick={() =>
                          navigate(
                            `/workshops/${workshop.id}`
                          )
                        }
                        className="w-full mt-6 h-11 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
                      >
                        View Workshop
                      </button>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

      </main>

    </div>
  );
};


export default Workshops;