import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchExpenses = async () => {
    try {
      const response = await api.get("/expenses");

      setExpenses(response.data.items);
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Failed to load expenses";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const getStatusClass = (status) => {
    switch (status) {
      case "DRAFT":
        return "bg-gray-100 text-gray-700";

      case "SUBMITTED":
        return "bg-yellow-100 text-yellow-700";

      case "APPROVED":
        return "bg-blue-100 text-blue-700";

      case "REJECTED":
        return "bg-red-100 text-red-700";

      case "REIMBURSEMENT_PENDING":
        return "bg-orange-100 text-orange-700";

      case "PAID":
        return "bg-green-100 text-green-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-600 text-lg">
          Loading expenses...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="flex items-center justify-between">

            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                Expenses
              </h1>

              <p className="text-gray-500 mt-2">
                Manage your expense reimbursement requests.
              </p>
            </div>

            <Link
              to="/expenses/create"
              className="bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-700"
            >
              + Create Expense
            </Link>

          </div>
        </div>

        {/* Expense Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">

          {expenses.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-gray-500">
                No expenses found.
              </p>

              <Link
                to="/expenses/create"
                className="inline-block mt-4 text-blue-600 font-semibold hover:underline"
              >
                Create your first expense
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                      Expense No
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                      Amount
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                      Description
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                      Date
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                      Status
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">

                  {expenses.map((expense) => (
                    <tr
                      key={expense.id}
                      className="hover:bg-gray-50"
                    >

                      <td className="px-6 py-4 font-medium text-gray-800">
                        {expense.expense_number}
                      </td>

                      <td className="px-6 py-4 text-gray-700">
                        ₹{expense.amount}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {expense.description || "-"}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {expense.expense_date}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusClass(
                            expense.status
                          )}`}
                        >
                          {expense.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <Link
                          to={`/expenses/${expense.id}`}
                          className="text-blue-600 font-semibold hover:underline"
                        >
                          View
                        </Link>
                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}

export default Expenses;