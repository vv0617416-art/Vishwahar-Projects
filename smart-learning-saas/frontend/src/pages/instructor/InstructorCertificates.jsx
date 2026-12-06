import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function InstructorCertificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const res = await api.get("/certificates/");
      setCertificates(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load certificates"
      );
    } finally {
      setLoading(false);
    }
  };

  const downloadCertificate = (certificate) => {
    if (certificate.download_url) {
      window.open(
        `${import.meta.env.VITE_API_URL}${certificate.download_url}`,
        "_blank"
      );
    } else {
      window.open(
        `${import.meta.env.VITE_API_URL}/certificates/${certificate.id}/download`,
        "_blank"
      );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <h2 className="text-2xl font-bold">
          Loading...
        </h2>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Certificates
        </h1>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Student</th>
              <th className="border p-3">Course</th>
              <th className="border p-3">Certificate No</th>
              <th className="border p-3">Issued Date</th>
              <th className="border p-3">Status</th>
              <th className="border p-3">Download</th>
            </tr>
          </thead>

          <tbody>
            {certificates.length > 0 ? (
              certificates.map((certificate) => (
                <tr
                  key={certificate.id}
                  className="hover:bg-gray-50"
                >
                  <td className="border p-3">
                    {certificate.id}
                  </td>

                  <td className="border p-3">
                    {certificate.student_name}
                  </td>

                  <td className="border p-3">
                    {certificate.course_name}
                  </td>

                  <td className="border p-3">
                    {certificate.certificate_number}
                  </td>

                  <td className="border p-3">
                    {certificate.issued_date
                      ? new Date(
                          certificate.issued_date
                        ).toLocaleDateString()
                      : "-"}
                  </td>

                  <td className="border p-3">
                    <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
                      {certificate.status}
                    </span>
                  </td>

                  <td className="border p-3">
                    <button
                      onClick={() =>
                        downloadCertificate(
                          certificate
                        )
                      }
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded"
                    >
                      Download
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="7"
                  className="text-center py-6 text-gray-500"
                >
                  No Certificates Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default InstructorCertificates;