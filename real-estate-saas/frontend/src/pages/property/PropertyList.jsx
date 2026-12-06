import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../../layouts/MainLayout";
import {
  getProperties,
  deleteProperty,
} from "../../services/propertyService";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const PropertyList = () => {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const propertiesPerPage = 5;

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, cityFilter]);

  const loadProperties = async () => {
    try {
      const response = await getProperties();
      setProperties(response.data);
    } catch (error) {
      console.error("Failed to load properties", error);
    } finally {
      setLoading(false);
    }
  };

  // Delete Property
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmDelete) return;

    try {
      await deleteProperty(id);

      alert("Property Deleted Successfully");

      loadProperties();
    } catch (error) {
      console.error(error);
      alert("Failed to delete property");
    }
  };

  // Export Excel
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      filteredProperties.map((property) => ({
        Title: property.title,
        City: property.city,
        MonthlyRent: property.monthly_rent,
        Status: property.status,
      }))
    );

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Properties"
    );

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const data = new Blob([excelBuffer], {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(data, "Properties.xlsx");
  };

  // Export PDF
  const exportToPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Property Report", 14, 20);

    autoTable(doc, {
      startY: 30,
      head: [["Title", "City", "Monthly Rent", "Status"]],
      body: filteredProperties.map((property) => [
        property.title,
        property.city,
        property.monthly_rent,
        property.status,
      ]),
    });

    doc.save("Property_Report.pdf");
  };

  // Search + Filter
  const filteredProperties = properties.filter((property) => {
    return (
      property.title.toLowerCase().includes(search.toLowerCase()) &&
      property.city.toLowerCase().includes(cityFilter.toLowerCase())
    );
  });

  // Pagination Logic
  const indexOfLastProperty = currentPage * propertiesPerPage;
  const indexOfFirstProperty =
    indexOfLastProperty - propertiesPerPage;

  const currentProperties = filteredProperties.slice(
    indexOfFirstProperty,
    indexOfLastProperty
  );

  const totalPages = Math.ceil(
    filteredProperties.length / propertiesPerPage
  );

  return (
    <MainLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Properties
        </h1>

        <button
          onClick={() => navigate("/properties/create")}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + Add Property
        </button>
      </div>

      {/* Export Buttons */}

      <div className="flex gap-3 mb-6">

        <button
          onClick={exportToExcel}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
        >
          Export Excel
        </button>

        <button
          onClick={exportToPDF}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
        >
          Export PDF
        </button>

      </div>

      {/* Search & Filter */}

      <div className="flex flex-col md:flex-row gap-4 mb-6">

        <input
          type="text"
          placeholder="Search Property..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 w-full md:w-80"
        />

        <input
          type="text"
          placeholder="Filter by City..."
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="border rounded-lg px-4 py-2 w-full md:w-60"
        />

      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>
              <th className="text-left p-4">Title</th>
              <th className="text-left p-4">City</th>
              <th className="text-left p-4">Monthly Rent</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Action</th>
            </tr>

          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="5" className="text-center p-6">
                  Loading...
                </td>
              </tr>

            ) : currentProperties.length === 0 ? (

              <tr>
                <td colSpan="5" className="text-center p-6">
                  No Properties Found
                </td>
              </tr>

            ) : (

              currentProperties.map((property) => (

                <tr
                  key={property.id}
                  className="border-t"
                >

                  <td className="p-4">
                    {property.title}
                  </td>

                  <td className="p-4">
                    {property.city}
                  </td>

                  <td className="p-4">
                    ₹ {property.monthly_rent}
                  </td>

                  <td className="p-4 capitalize">
                    {property.status}
                  </td>

                  <td className="p-4 space-x-2">

                    <button
                      onClick={() =>
                        navigate(`/properties/edit/${property.id}`)
                      }
                      className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(property.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                    >
                      Delete
                    </button>

                    <button
                      onClick={() =>
                        navigate(`/properties/${property.id}/images`)
                      }
                      className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    >
                      Images
                    </button>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

        {/* Pagination */}

        <div className="flex justify-between items-center p-4 border-t">

          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="bg-gray-200 px-4 py-2 rounded disabled:opacity-50"
          >
            Previous
          </button>

          <span className="font-semibold">
            Page {currentPage} of {totalPages || 1}
          </span>

          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={
              currentPage === totalPages || totalPages === 0
            }
            className="bg-gray-200 px-4 py-2 rounded disabled:opacity-50"
          >
            Next
          </button>

        </div>

      </div>

    </MainLayout>
  );
};

export default PropertyList;