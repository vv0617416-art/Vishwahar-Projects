import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function StudentCertificates() {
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

  const downloadCertificate = (id) => {
    window.open(
      `${import.meta.env.VITE_API_URL}/certificates/download/${id}`,
      "_blank"
    );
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
          My Certificates
        </h1>
      </div>

      <div className="overflow-x-auto">

        <table className="min-w-full border">

          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Certificate No</th>
              <th className="border p-3">Course</th>
              <th className="border p-3">Issue Date</th>
              <th className="border p-3">Grade</th>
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

                  <td className="border p-3 font-medium">
                    {certificate.certificate_number || "-"}
                  </td>

                  <td className="border p-3">
                    {certificate.course_name ||
                      certificate.course ||
                      "-"}
                  </td>

                  <td className="border p-3">
                    {certificate.issue_date ||
                      certificate.created_at ||
                      "-"}
                  </td>

                  <td className="border p-3">
                    {certificate.grade || "-"}
                  </td>

                  <td className="border p-3">
                    <button
                      onClick={() =>
                        downloadCertificate(certificate.id)
                      }
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
                    >
                      Download
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="6"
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

export default StudentCertificates;