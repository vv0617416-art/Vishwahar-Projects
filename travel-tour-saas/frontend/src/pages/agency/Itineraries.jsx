import { useEffect, useState } from "react";
import api from "../../services/api";

function AgencyItineraries() {
  const [tours, setTours] = useState([]);
  const [days, setDays] = useState([]);
  const [activities, setActivities] = useState([]);

  const [tourId, setTourId] = useState("");
  const [dayNumber, setDayNumber] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [activityDayId, setActivityDayId] = useState("");
  const [activityName, setActivityName] = useState("");
  const [location, setLocation] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [activityDescription, setActivityDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [submittingDay, setSubmittingDay] = useState(false);
  const [submittingActivity, setSubmittingActivity] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const tourResponse = await api.get("/tours/");

      const tourList = tourResponse.data;

      setTours(tourList);

      // Fetch itinerary days for every tour
      const dayResponses = await Promise.all(
        tourList.map(async (tour) => {
          try {
            const response = await api.get(
              `/itineraries/days/${tour.id}`
            );

            return response.data;
          } catch (err) {
            console.error(
              `Failed to load days for tour ${tour.id}`,
              err
            );

            return [];
          }
        })
      );

      const allDays = dayResponses.flat();

      setDays(allDays);

      // Fetch activities for every tour day
      const activityResponses = await Promise.all(
        allDays.map(async (day) => {
          try {
            const response = await api.get(
              `/itineraries/activities/${day.id}`
            );

            return response.data;
          } catch (err) {
            console.error(
              `Failed to load activities for day ${day.id}`,
              err
            );

            return [];
          }
        })
      );

      const allActivities = activityResponses.flat();

      setActivities(allActivities);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load tours and itinerary data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateDay = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!tourId || !dayNumber || !title.trim()) {
      setError(
        "Tour, day number and title are required"
      );
      return;
    }

    setSubmittingDay(true);

    try {
      await api.post("/itineraries/days", {
        tour_package_id: Number(tourId),
        day_number: Number(dayNumber),
        title: title.trim(),
        description: description.trim(),
      });

      setTourId("");
      setDayNumber("");
      setTitle("");
      setDescription("");

      setSuccess("Tour day created successfully");

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to create tour day"
      );
    } finally {
      setSubmittingDay(false);
    }
  };

  const handleCreateActivity = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !activityDayId ||
      !activityName.trim() ||
      !location.trim() ||
      !startTime ||
      !endTime
    ) {
      setError(
        "Day, activity name, location, start time and end time are required"
      );
      return;
    }

    setSubmittingActivity(true);

    try {
      await api.post("/itineraries/activities", {
        tour_day_id: Number(activityDayId),
        activity_name: activityName.trim(),
        location: location.trim(),
        start_time: startTime,
        end_time: endTime,
        description: activityDescription.trim(),
      });

      setActivityDayId("");
      setActivityName("");
      setLocation("");
      setStartTime("");
      setEndTime("");
      setActivityDescription("");

      setSuccess(
        "Itinerary activity created successfully"
      );

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to create activity"
      );
    } finally {
      setSubmittingActivity(false);
    }
  };

  const getTourName = (tourId) => {
    const tour = tours.find(
      (item) => item.id === tourId
    );

    return tour ? tour.title : "-";
  };

  const getDayNumber = (dayId) => {
    const day = days.find(
      (item) => item.id === dayId
    );

    return day ? day.day_number : "-";
  };

  const getActivityTime = (time) => {
    if (!time) {
      return "-";
    }

    return String(time).slice(0, 5);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Itineraries
        </h1>

        <p className="text-gray-600 mt-2">
          Manage tour days and itinerary activities.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="bg-green-100 text-green-700 px-4 py-3 rounded-lg mb-6">
          {success}
        </div>
      )}

      {/* Create Tour Day */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">
          Create Tour Day
        </h2>

        <form onSubmit={handleCreateDay}>
          {/* Tour */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tour
            </label>

            <select
              value={tourId}
              onChange={(e) =>
                setTourId(e.target.value)
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            >
              <option value="">
                Select Tour
              </option>

              {tours.map((tour) => (
                <option
                  key={tour.id}
                  value={tour.id}
                >
                  {tour.title}
                </option>
              ))}
            </select>
          </div>

          {/* Day Number */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Day Number
            </label>

            <input
              type="number"
              min="1"
              value={dayNumber}
              onChange={(e) =>
                setDayNumber(e.target.value)
              }
              placeholder="Example: 1"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          {/* Title */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              placeholder="Enter day title"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          {/* Description */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              placeholder="Enter day description"
              rows="3"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          <button
            type="submit"
            disabled={submittingDay}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {submittingDay
              ? "Creating..."
              : "Create Tour Day"}
          </button>
        </form>
      </div>

      {/* Create Activity */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">
          Create Itinerary Activity
        </h2>

        <form onSubmit={handleCreateActivity}>
          {/* Day */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tour Day
            </label>

            <select
              value={activityDayId}
              onChange={(e) =>
                setActivityDayId(e.target.value)
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            >
              <option value="">
                Select Tour Day
              </option>

              {days.map((day) => (
                <option
                  key={day.id}
                  value={day.id}
                >
                  {getTourName(day.tour_package_id)} - Day{" "}
                  {day.day_number}
                </option>
              ))}
            </select>
          </div>

          {/* Activity Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Activity Name
            </label>

            <input
              type="text"
              value={activityName}
              onChange={(e) =>
                setActivityName(e.target.value)
              }
              placeholder="Enter activity name"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          {/* Location */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>

            <input
              type="text"
              value={location}
              onChange={(e) =>
                setLocation(e.target.value)
              }
              placeholder="Enter location"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          {/* Start Time */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Time
            </label>

            <input
              type="time"
              value={startTime}
              onChange={(e) =>
                setStartTime(e.target.value)
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          {/* End Time */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Time
            </label>

            <input
              type="time"
              value={endTime}
              onChange={(e) =>
                setEndTime(e.target.value)
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          {/* Description */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>

            <textarea
              value={activityDescription}
              onChange={(e) =>
                setActivityDescription(e.target.value)
              }
              placeholder="Enter activity description"
              rows="3"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          <button
            type="submit"
            disabled={submittingActivity}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {submittingActivity
              ? "Creating..."
              : "Create Activity"}
          </button>
        </form>
      </div>

      {/* Tour Days List */}
      <div className="bg-white rounded-xl shadow overflow-hidden mb-8">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Tour Days
          </h2>
        </div>

        {loading ? (
          <div className="p-6">
            <p className="text-gray-600">
              Loading itinerary days...
            </p>
          </div>
        ) : days.length === 0 ? (
          <div className="p-6">
            <p className="text-gray-500">
              No itinerary days found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-6">ID</th>
                  <th className="py-3 px-6">Tour</th>
                  <th className="py-3 px-6">Day</th>
                  <th className="py-3 px-6">Title</th>
                  <th className="py-3 px-6">
                    Description
                  </th>
                </tr>
              </thead>

              <tbody>
                {days.map((day) => (
                  <tr
                    key={day.id}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="py-4 px-6">
                      {day.id}
                    </td>

                    <td className="py-4 px-6">
                      {getTourName(
                        day.tour_package_id
                      )}
                    </td>

                    <td className="py-4 px-6">
                      {day.day_number}
                    </td>

                    <td className="py-4 px-6 font-medium">
                      {day.title}
                    </td>

                    <td className="py-4 px-6 text-gray-600">
                      {day.description || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Activities List */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Itinerary Activities
          </h2>
        </div>

        {loading ? (
          <div className="p-6">
            <p className="text-gray-600">
              Loading activities...
            </p>
          </div>
        ) : activities.length === 0 ? (
          <div className="p-6">
            <p className="text-gray-500">
              No itinerary activities found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-6">
                    ID
                  </th>

                  <th className="py-3 px-6">
                    Tour
                  </th>

                  <th className="py-3 px-6">
                    Day
                  </th>

                  <th className="py-3 px-6">
                    Activity
                  </th>

                  <th className="py-3 px-6">
                    Location
                  </th>

                  <th className="py-3 px-6">
                    Start Time
                  </th>

                  <th className="py-3 px-6">
                    End Time
                  </th>

                  <th className="py-3 px-6">
                    Description
                  </th>
                </tr>
              </thead>

              <tbody>
                {activities.map((activity) => {
                  const day = days.find(
                    (item) =>
                      item.id === activity.tour_day_id
                  );

                  return (
                    <tr
                      key={activity.id}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="py-4 px-6">
                        {activity.id}
                      </td>

                      <td className="py-4 px-6">
                        {day
                          ? getTourName(
                              day.tour_package_id
                            )
                          : "-"}
                      </td>

                      <td className="py-4 px-6">
                        {getDayNumber(
                          activity.tour_day_id
                        )}
                      </td>

                      <td className="py-4 px-6 font-medium">
                        {activity.activity_name}
                      </td>

                      <td className="py-4 px-6">
                        {activity.location}
                      </td>

                      <td className="py-4 px-6">
                        {getActivityTime(
                          activity.start_time
                        )}
                      </td>

                      <td className="py-4 px-6">
                        {getActivityTime(
                          activity.end_time
                        )}
                      </td>

                      <td className="py-4 px-6 text-gray-600">
                        {activity.description || "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AgencyItineraries;