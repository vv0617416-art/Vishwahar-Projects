import { useEffect, useState } from "react";
import api from "../../services/api";

function AgencyDocuments() {
  const [documents, setDocuments] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [bookingId, setBookingId] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      // Get bookings
      const bookingsResponse = await api.get("/bookings/");
      setBookings(bookingsResponse.data);

      // Get documents for all bookings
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
  // UPLOAD DOCUMENT
  // =========================================================

  const handleUpload = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!bookingId || !documentType || !file) {
      setError(
        "Booking, document type and file are required"
      );
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();

      formData.append("booking_id", bookingId);
      formData.append("document_type", documentType);
      formData.append("file", file);

      // Backend endpoint: POST /documents/
      await api.post("/documents/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setBookingId("");
      setDocumentType("");
      setFile(null);

      const fileInput =
        document.getElementById("document-file");

      if (fileInput) {
        fileInput.value = "";
      }

      setSuccess("Document uploaded successfully");

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to upload document"
      );
    } finally {
      setUploading(false);
    }
  };

  // =========================================================
  // OPEN PDF
  // =========================================================

  const openPdf = async (url) => {
    setError("");
    setSuccess("");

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
  // BOOKING CONFIRMATION PDF
  // =========================================================

  const handleBookingConfirmation = (bookingId) => {
    openPdf(
      `/documents/booking-pdf/${bookingId}`
    );
  };

  // =========================================================
  // ITINERARY PDF
  // =========================================================

  const handleItinerary = (bookingId) => {
    openPdf(
      `/documents/itinerary-pdf/${bookingId}`
    );
  };

  // =========================================================
  // INVOICE PDF
  // =========================================================

  const handleInvoice = (bookingId) => {
    openPdf(
      `/documents/invoice-pdf/${bookingId}`
    );
  };

  // =========================================================
  // VOUCHER PDF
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
          Upload and manage travel documents for bookings.
        </p>
      </div>

      {/* =====================================================
          ERROR MESSAGE
      ====================================================== */}

      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* =====================================================
          SUCCESS MESSAGE
      ====================================================== */}

      {success && (
        <div className="bg-green-100 text-green-700 px-4 py-3 rounded-lg mb-6">
          {success}
        </div>
      )}

      {/* =====================================================
          UPLOAD DOCUMENT
      ====================================================== */}

      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">
          Upload Document
        </h2>

        <form onSubmit={handleUpload}>
          {/* Booking */}

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Booking
            </label>

            <select
              value={bookingId}
              onChange={(e) =>
                setBookingId(e.target.value)
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            >
              <option value="">
                Select Booking
              </option>

              {bookings.map((booking) => (
                <option
                  key={booking.id}
                  value={booking.id}
                >
                  Booking #{booking.id}
                </option>
              ))}
            </select>
          </div>

          {/* Document Type */}

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Document Type
            </label>

            <input
              type="text"
              value={documentType}
              onChange={(e) =>
                setDocumentType(e.target.value)
              }
              placeholder="Example: Passport, Visa, Ticket"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          {/* File */}

          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              File
            </label>

            <input
              id="document-file"
              type="file"
              onChange={(e) =>
                setFile(e.target.files[0])
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          {/* Upload Button */}

          <button
            type="submit"
            disabled={uploading}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {uploading
              ? "Uploading..."
              : "Upload Document"}
          </button>
        </form>
      </div>

      {/* =====================================================
          PDF DOCUMENTS
      ====================================================== */}

      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">
          Generate Booking Documents
        </h2>

        {bookings.length === 0 ? (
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

                    {/* Booking Confirmation */}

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
          DOCUMENT LIST
      ====================================================== */}

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Document List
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
                    Uploaded By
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
                      {document.uploaded_by}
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

export default AgencyDocuments;