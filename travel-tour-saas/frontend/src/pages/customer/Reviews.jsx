import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import api from "../../services/api";

function CustomerReviews() {
  const [reviews, setReviews] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [reviewsResponse, bookingsResponse] =
        await Promise.all([
          api.get("/reviews/"),
          api.get("/bookings/"),
        ]);

      setReviews(reviewsResponse.data);

      // Only completed bookings can be reviewed
      const completedBookings = bookingsResponse.data.filter(
        (booking) =>
          (booking.booking_status || booking.status) ===
          "Completed"
      );

      setBookings(completedBookings);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load reviews"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onSubmit = async (data) => {
    try {
      setMessage("");
      setError("");

      await api.post("/reviews/", {
        booking_id: Number(data.booking_id),
        rating: Number(data.rating),
        comment: data.comment,
      });

      setMessage("Review submitted successfully.");

      reset();

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to submit review"
      );
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Reviews
        </h1>

        <p className="text-gray-600 mt-2">
          Submit and view your tour reviews.
        </p>
      </div>

      {/* Messages */}
      {message && (
        <div className="bg-green-100 text-green-700 px-4 py-3 rounded-lg mb-6">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Submit Review */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">
          Submit Review
        </h2>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
        >
          {/* Booking */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Booking
            </label>

            <select
              {...register("booking_id", {
                required: "Booking is required",
              })}
              className="w-full border rounded-lg px-4 py-2"
            >
              <option value="">
                Select completed booking
              </option>

              {bookings.map((booking) => (
                <option
                  key={booking.id}
                  value={booking.id}
                >
                  Booking #{booking.id} - Tour #
                  {booking.tour_package_id}
                </option>
              ))}
            </select>

            {errors.booking_id && (
              <p className="text-red-500 text-sm mt-1">
                {errors.booking_id.message}
              </p>
            )}

            {bookings.length === 0 && (
              <p className="text-gray-500 text-sm mt-2">
                No completed bookings available for review.
              </p>
            )}
          </div>

          {/* Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rating
            </label>

            <select
              {...register("rating", {
                required: "Rating is required",
              })}
              className="w-full border rounded-lg px-4 py-2"
            >
              <option value="">
                Select rating
              </option>

              <option value="1">1 - Poor</option>
              <option value="2">2 - Fair</option>
              <option value="3">3 - Good</option>
              <option value="4">4 - Very Good</option>
              <option value="5">5 - Excellent</option>
            </select>

            {errors.rating && (
              <p className="text-red-500 text-sm mt-1">
                {errors.rating.message}
              </p>
            )}
          </div>

          {/* Comment */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comment
            </label>

            <textarea
              {...register("comment", {
                required: "Comment is required",
              })}
              rows="4"
              placeholder="Write your review..."
              className="w-full border rounded-lg px-4 py-2"
            />

            {errors.comment && (
              <p className="text-red-500 text-sm mt-1">
                {errors.comment.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={bookings.length === 0}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            Submit Review
          </button>
        </form>
      </div>

      {/* My Reviews */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            My Reviews
          </h2>
        </div>

        {loading ? (
          <div className="p-6">
            <p className="text-gray-600">
              Loading reviews...
            </p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-6">
            <p className="text-gray-500">
              No reviews found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-6">ID</th>
                  <th className="py-3 px-6">
                    Tour Package
                  </th>
                  <th className="py-3 px-6">Rating</th>
                  <th className="py-3 px-6">Comment</th>
                  <th className="py-3 px-6">
                    Created At
                  </th>
                </tr>
              </thead>

              <tbody>
                {reviews.map((review) => (
                  <tr
                    key={review.id}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="py-4 px-6">
                      {review.id}
                    </td>

                    <td className="py-4 px-6">
                      {review.tour_package_id}
                    </td>

                    <td className="py-4 px-6">
                      {review.rating} / 5
                    </td>

                    <td className="py-4 px-6">
                      {review.comment}
                    </td>

                    <td className="py-4 px-6">
                      {review.created_at
                        ? new Date(
                            review.created_at
                          ).toLocaleString()
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomerReviews;