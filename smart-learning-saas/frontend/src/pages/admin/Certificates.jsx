import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const res = await api.get("/certificates/");
      setCertificates(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to load certificates"
      );
    }
  };

  const downloadCertificate = (id) => {
    window.open(
      `http://localhost:8000/certificates/download/${id}`,
      "_blank"
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Certificates
        </h1>

        <button
          onClick={() => navigate("/admin/generate-certificate")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          + Generate Certificate
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-3">ID</th>
              <th className="text-left p-3">Student</th>
              <th className="text-left p-3">Course</th>
              <th className="text-left p-3">Issue Date</th>
              <th className="text-left p-3">Certificate No.</th>
              <th className="text-left p-3">Download</th>
            </tr>
          </thead>

          <tbody>
            {certificates.map((certificate) => (
              <tr
                key={certificate.id}
                className="border-b hover:bg-gray-50"
              >
                <td className="p-3">{certificate.id}</td>

                <td className="p-3">
                  {certificate.student_name || "-"}
                </td>

                <td className="p-3">
                  {certificate.course_name || "-"}
                </td>

                <td className="p-3">
                  {certificate.issue_date}
                </td>

                <td className="p-3 font-medium">
                  {certificate.certificate_number}
                </td>

                <td className="p-3">
                  <button
                    onClick={() => downloadCertificate(certificate.id)}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg"
                  >
                    Download PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {certificates.length === 0 && (
          <p className="text-center py-6 text-gray-500">
            No Certificates Found
          </p>
        )}
      </div>
    </div>
  );
}

export default Certificates;