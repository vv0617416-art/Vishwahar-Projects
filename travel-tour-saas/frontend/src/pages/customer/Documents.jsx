import { useEffect, useState } from "react";
import api from "../../services/api";

function CustomerDocuments() {
  const [documents, setDocuments] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      // Get customer's bookings
      const bookingsResponse = await api.get("/bookings/");

      setBookings(bookingsResponse.data);

      // Get documents for customer's bookings
      const allDocuments = [];

      for (const booking of bookingsResponse.data) {
        try {
          const response = await api.get(
            `/documents/booking/${booking.id}`
          );

          if (Array.isArray(response.data)) {
            allDocuments.push(...response.data);
          }
        } catch (err) {
          console.error(
            `Failed to load documents for booking ${booking.id}`,
            err
          );
        }
      }

      setDocuments(allDocuments);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load documents"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // =========================================================
  // OPEN PDF
  // =========================================================

  const openPdf = async (url) => {
    setError("");

    try {
      const response = await api.get(url, {
        responseType: "blob",
      });

      const pdfBlob = new Blob([response.data], {
        type: "application/pdf",
      });

      const pdfUrl =
        window.URL.createObjectURL(pdfBlob);

      window.open(pdfUrl, "_blank");
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to generate PDF"
      );
    }
  };

  // =========================================================
  // BOOKING CONFIRMATION
  // =========================================================

  const handleBookingConfirmation = (bookingId) => {
    openPdf(
      `/documents/booking-pdf/${bookingId}`
    );
  };

  // =========================================================
  // ITINERARY
  // =========================================================

  const handleItinerary = (bookingId) => {
    openPdf(
      `/documents/itinerary-pdf/${bookingId}`
    );
  };

  // =========================================================
  // INVOICE
  // =========================================================

  const handleInvoice = (bookingId) => {
    openPdf(
      `/documents/invoice-pdf/${bookingId}`
    );
  };

  // =========================================================
  // VOUCHER
  // =========================================================

  const handleVoucher = (bookingId) => {
    openPdf(
      `/documents/voucher-pdf/${bookingId}`
    );
  };

  return (
    <div>
      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Documents
        </h1>

        <p className="text-gray-600 mt-2">
          View your travel documents and booking files.
        </p>
      </div>

      {/* =====================================================
          ERROR
      ====================================================== */}

      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* =====================================================
          GENERATE BOOKING DOCUMENTS
      ====================================================== */}

      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">
          Generate Booking Documents
        </h2>

        {loading ? (
          <p className="text-gray-600">
            Loading bookings...
          </p>
        ) : bookings.length === 0 ? (
          <p className="text-gray-500">
            No bookings available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-6">
                    Booking ID
                  </th>

                  <th className="py-3 px-6">
                    Booking Status
                  </th>

                  <th className="py-3 px-6">
                    Booking Confirmation
                  </th>

                  <th className="py-3 px-6">
                    Itinerary
                  </th>

                  <th className="py-3 px-6">
                    Invoice
                  </th>

                  <th className="py-3 px-6">
                    Voucher
                  </th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="py-4 px-6 font-medium">
                      #{booking.id}
                    </td>

                    <td className="py-4 px-6">
                      {booking.booking_status}
                    </td>

                    {/* Confirmation */}

                    <td className="py-4 px-6">
                      <button
                        type="button"
                        onClick={() =>
                          handleBookingConfirmation(
                            booking.id
                          )
                        }
                        className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 text-sm"
                      >
                        Confirmation
                      </button>
                    </td>

                    {/* Itinerary */}

                    <td className="py-4 px-6">
                      <button
                        type="button"
                        onClick={() =>
                          handleItinerary(
                            booking.id
                          )
                        }
                        className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 text-sm"
                      >
                        Itinerary
                      </button>
                    </td>

                    {/* Invoice */}

                    <td className="py-4 px-6">
                      <button
                        type="button"
                        onClick={() =>
                          handleInvoice(
                            booking.id
                          )
                        }
                        className="bg-purple-600 text-white px-3 py-2 rounded-lg hover:bg-purple-700 text-sm"
                      >
                        Invoice
                      </button>
                    </td>

                    {/* Voucher */}

                    <td className="py-4 px-6">
                      <button
                        type="button"
                        onClick={() =>
                          handleVoucher(
                            booking.id
                          )
                        }
                        className="bg-orange-600 text-white px-3 py-2 rounded-lg hover:bg-orange-700 text-sm"
                      >
                        Voucher
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* =====================================================
          MY DOCUMENTS
      ====================================================== */}

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            My Documents
          </h2>
        </div>

        {loading ? (
          <div className="p-6">
            <p className="text-gray-600">
              Loading documents...
            </p>
          </div>
        ) : documents.length === 0 ? (
          <div className="p-6">
            <p className="text-gray-500">
              No documents found.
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
                    Booking ID
                  </th>

                  <th className="py-3 px-6">
                    Document Type
                  </th>

                  <th className="py-3 px-6">
                    File
                  </th>

                  <th className="py-3 px-6">
                    Created At
                  </th>
                </tr>
              </thead>

              <tbody>
                {documents.map((document) => (
                  <tr
                    key={document.id}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="py-4 px-6">
                      {document.id}
                    </td>

                    <td className="py-4 px-6">
                      {document.booking_id}
                    </td>

                    <td className="py-4 px-6">
                      {document.document_type}
                    </td>

                    <td className="py-4 px-6">
                      <a
                        href={document.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        View File
                      </a>
                    </td>

                    <td className="py-4 px-6">
                      {document.created_at
                        ? new Date(
                            document.created_at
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

export default CustomerDocuments;