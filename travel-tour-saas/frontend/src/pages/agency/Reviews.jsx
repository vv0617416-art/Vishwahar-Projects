import { useEffect, useState } from "react";
import api from "../../services/api";

function AgencyReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reviews/");
      setReviews(response.data);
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
    fetchReviews();
  }, []);

  const handleDelete = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(reviewId);
      setError("");

      await api.delete(`/reviews/${reviewId}`);

      setReviews((currentReviews) =>
        currentReviews.filter(
          (review) => review.id !== reviewId
        )
      );
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to delete review"
      );
    } finally {
      setDeletingId(null);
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
          View and manage customer reviews.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Reviews Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Customer Reviews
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
                  <th className="py-3 px-6">
                    ID
                  </th>

                  <th className="py-3 px-6">
                    Customer ID
                  </th>

                  <th className="py-3 px-6">
                    Tour Package ID
                  </th>

                  <th className="py-3 px-6">
                    Rating
                  </th>

                  <th className="py-3 px-6">
                    Comment
                  </th>

                  <th className="py-3 px-6">
                    Created At
                  </th>

                  <th className="py-3 px-6">
                    Action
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
                      {review.customer_id}
                    </td>

                    <td className="py-4 px-6">
                      {review.tour_package_id}
                    </td>

                    <td className="py-4 px-6">
                      {review.rating} / 5
                    </td>

                    <td className="py-4 px-6">
                      {review.comment || "-"}
                    </td>

                    <td className="py-4 px-6">
                      {review.created_at
                        ? new Date(
                            review.created_at
                          ).toLocaleString()
                        : "-"}
                    </td>

                    <td className="py-4 px-6">
                      <button
                        onClick={() =>
                          handleDelete(review.id)
                        }
                        disabled={
                          deletingId === review.id
                        }
                        className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
                      >
                        {deletingId === review.id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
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

export default AgencyReviews;