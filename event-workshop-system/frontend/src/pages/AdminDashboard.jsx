import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import {
  getDashboardStats,
  getPopularWorkshop,
  getParticipantsPerWorkshop,
  getAvailableSeats,
  getMonthlyRegistrations,
} from "../services/dashboard";


const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [popularWorkshop, setPopularWorkshop] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [availableSeats, setAvailableSeats] = useState([]);
  const [monthlyRegistrations, setMonthlyRegistrations] =
    useState([]);

  const [loading, setLoading] = useState(true);


  useEffect(() => {
    loadDashboard();
  }, []);


  const loadDashboard = async () => {
    try {
      setLoading(true);

      const [
        statsData,
        popularData,
        participantsData,
        seatsData,
        monthlyData,
      ] = await Promise.all([
        getDashboardStats(),
        getPopularWorkshop(),
        getParticipantsPerWorkshop(),
        getAvailableSeats(),
        getMonthlyRegistrations(),
      ]);

      setStats(statsData);
      setPopularWorkshop(popularData);
      setParticipants(participantsData);
      setAvailableSeats(seatsData);
      setMonthlyRegistrations(monthlyData);

    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">

        <div className="text-center">

          <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto" />

          <p className="text-sm text-gray-500 mt-4">
            Loading dashboard...
          </p>

        </div>

      </div>
    );
  }


  return (
    <div className="min-h-screen bg-gray-100">

      {/* Page Header */}

      <div className="bg-white border-b border-gray-200">

        <div className="w-full px-8 py-7">

          <div className="flex items-center justify-between gap-5">

            <div>

              <h1 className="text-3xl font-bold text-gray-900">
                Dashboard
              </h1>

              <p className="text-gray-500 mt-1">
                Overview of your event workshop system.
              </p>

            </div>


            <button
              onClick={loadDashboard}
              className="h-10 px-4 rounded-md border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition"
            >
              Refresh
            </button>

          </div>

        </div>

      </div>


      <main className="w-full px-8 py-7">

        {/* Statistics */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

          {/* Total Workshops */}

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-5">

            <p className="text-sm text-gray-500">
              Total Workshops
            </p>

            <p className="text-2xl font-bold text-gray-900 mt-2">
              {stats?.total_workshops ?? 0}
            </p>

          </div>


          {/* Registrations */}

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-5">

            <p className="text-sm text-gray-500">
              Total Registrations
            </p>

            <p className="text-2xl font-bold text-gray-900 mt-2">
              {stats?.total_registrations ?? 0}
            </p>

          </div>


          {/* Participants */}

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-5">

            <p className="text-sm text-gray-500">
              Total Participants
            </p>

            <p className="text-2xl font-bold text-gray-900 mt-2">
              {stats?.total_participants ?? 0}
            </p>

          </div>


          {/* Revenue */}

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-5">

            <p className="text-sm text-gray-500">
              Total Revenue
            </p>

            <p className="text-2xl font-bold text-gray-900 mt-2">
              ₹{stats?.total_revenue ?? 0}
            </p>

          </div>

        </div>


        {/* Popular Workshop + Seats */}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">

          {/* Popular Workshop */}

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm">

            <div className="px-6 py-5 border-b border-gray-200">

              <h2 className="text-xl font-semibold text-gray-900">
                Most Popular Workshop
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Workshop with the highest number of participants.
              </p>

            </div>


            <div className="p-6">

              {popularWorkshop ? (

                <div className="border border-gray-200 rounded-md p-5">

                  <p className="text-xs text-gray-500">
                    Workshop
                  </p>

                  <h3 className="text-lg font-semibold text-gray-900 mt-1">
                    {popularWorkshop.title ||
                      `Workshop #${
                        popularWorkshop.workshop_id ??
                        popularWorkshop.id
                      }`}
                  </h3>


                  <div className="mt-5">

                    <p className="text-sm text-gray-500">
                      Participants
                    </p>

                    <p className="text-2xl font-bold text-blue-600 mt-1">
                      {popularWorkshop.participant_count ??
                        popularWorkshop.count ??
                        0}
                    </p>

                  </div>

                </div>

              ) : (

                <p className="text-sm text-gray-500">
                  No workshop data available.
                </p>

              )}

            </div>

          </div>


          {/* Available Seats */}

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm">

            <div className="px-6 py-5 border-b border-gray-200">

              <h2 className="text-xl font-semibold text-gray-900">
                Available Seats
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Current seat availability for workshops.
              </p>

            </div>


            <div className="p-6">

              {availableSeats.length > 0 ? (

                <div className="space-y-5">

                  {availableSeats.map(
                    (item, index) => {

                      const capacity =
                        item.capacity ?? 0;

                      const available =
                        item.available_seats ?? 0;

                      const percentage =
                        capacity > 0
                          ? Math.min(
                              100,
                              (available /
                                capacity) *
                                100
                            )
                          : 0;


                      return (
                        <div key={index}>

                          <div className="flex items-center justify-between mb-2">

                            <span className="text-sm font-medium text-gray-700">
                              Workshop #
                              {item.workshop_id ??
                                item.id ??
                                index + 1}
                            </span>

                            <span className="text-sm text-gray-600">
                              {available} /{" "}
                              {capacity}
                            </span>

                          </div>


                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">

                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{
                                width: `${percentage}%`,
                              }}
                            />

                          </div>

                        </div>
                      );
                    }
                  )}

                </div>

              ) : (

                <p className="text-sm text-gray-500">
                  No seat information available.
                </p>

              )}

            </div>

          </div>

        </div>


        {/* Participants Per Workshop */}

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm mt-6 overflow-hidden">

          <div className="px-6 py-5 border-b border-gray-200">

            <h2 className="text-xl font-semibold text-gray-900">
              Participants per Workshop
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Number of registered participants for each workshop.
            </p>

          </div>


          {participants.length > 0 ? (

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead>

                  <tr className="bg-gray-50 border-b border-gray-200">

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Workshop
                    </th>

                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Participants
                    </th>

                  </tr>

                </thead>


                <tbody className="divide-y divide-gray-200">

                  {participants.map(
                    (item, index) => (

                      <tr
                        key={index}
                        className="hover:bg-gray-50"
                      >

                        <td className="px-6 py-4">

                          <p className="text-sm font-medium text-gray-800">
                            {item.title ||
                              item.workshop_title ||
                              `Workshop #${
                                item.workshop_id ??
                                item.id
                              }`}
                          </p>

                        </td>


                        <td className="px-6 py-4 text-right">

                          <span className="text-sm font-semibold text-gray-800">
                            {item.participant_count ??
                              item.count ??
                              item.total_participants ??
                              0}
                          </span>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          ) : (

            <div className="p-10 text-center">

              <p className="text-sm text-gray-500">
                No participant data available.
              </p>

            </div>

          )}

        </div>


        {/* Monthly Registrations */}

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm mt-6 overflow-hidden">

          <div className="px-6 py-5 border-b border-gray-200">

            <h2 className="text-xl font-semibold text-gray-900">
              Monthly Registrations
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Registration count by month.
            </p>

          </div>


          {monthlyRegistrations.length > 0 ? (

            <div className="p-6">

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">

                {monthlyRegistrations.map(
                  (item, index) => (

                    <div
                      key={index}
                      className="border border-gray-200 rounded-md p-4"
                    >

                      <p className="text-sm text-gray-500">
                        {item.month ||
                          item.month_name ||
                          `Month ${index + 1}`}
                      </p>

                      <p className="text-2xl font-bold text-gray-900 mt-2">
                        {item.count ??
                          item.registration_count ??
                          0}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        Registrations
                      </p>

                    </div>

                  )
                )}

              </div>

            </div>

          ) : (

            <div className="p-10 text-center">

              <p className="text-sm text-gray-500">
                No monthly registration data available.
              </p>

            </div>

          )}

        </div>

      </main>

    </div>
  );
};


export default AdminDashboard;