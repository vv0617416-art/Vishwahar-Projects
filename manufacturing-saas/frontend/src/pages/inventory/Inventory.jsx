import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function Inventory() {
  const [transactions, setTransactions] = useState([]);
  const [lowStock, setLowStock] = useState([]);

  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [loadingLowStock, setLoadingLowStock] = useState(false);

  const [error, setError] = useState("");

  const formatData = (data) => {
    if (Array.isArray(data)) {
      return data;
    }

    if (data?.transactions && Array.isArray(data.transactions)) {
      return data.transactions;
    }

    if (data?.materials && Array.isArray(data.materials)) {
      return data.materials;
    }

    if (data?.data && Array.isArray(data.data)) {
      return data.data;
    }

    return [];
  };

  const loadTransactions = async () => {
    setLoadingTransactions(true);
    setError("");

    try {
      const response = await api.get("/inventory/transactions");
      setTransactions(formatData(response.data));
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load inventory transactions"
      );
    } finally {
      setLoadingTransactions(false);
    }
  };

  const loadLowStock = async () => {
    setLoadingLowStock(true);
    setError("");

    try {
      const response = await api.get("/inventory/low-stock");
      setLowStock(formatData(response.data));
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load low-stock materials"
      );
    } finally {
      setLoadingLowStock(false);
    }
  };

  useEffect(() => {
    loadTransactions();
    loadLowStock();
  }, []);

  const getTransactionValue = (item, keys) => {
    for (const key of keys) {
      if (item?.[key] !== undefined && item?.[key] !== null) {
        return item[key];
      }
    }

    return "-";
  };

  const getStockValue = (item, keys) => {
    for (const key of keys) {
      if (item?.[key] !== undefined && item?.[key] !== null) {
        return item[key];
      }
    }

    return "-";
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Inventory
          </h1>

          <p className="text-gray-500 mt-1">
            View inventory transactions and low-stock materials.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={loadTransactions}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Refresh Transactions
          </button>

          <button
            onClick={loadLowStock}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg"
          >
            Refresh Stock
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-100 border border-red-300 px-4 py-3 text-red-700">
          {Array.isArray(error)
            ? error.map((item, index) => (
                <div key={index}>
                  {item.msg || "Validation error"}
                </div>
              ))
            : error}
        </div>
      )}

      {/* Low Stock */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Low Stock Materials
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Materials that are below their minimum stock level.
              </p>
            </div>

            <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-medium">
              {lowStock.length}
            </span>
          </div>
        </div>

        {loadingLowStock ? (
          <div className="p-6 text-gray-500">
            Loading low-stock materials...
          </div>
        ) : lowStock.length === 0 ? (
          <div className="p-6 text-green-600">
            No low-stock materials found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                    Material
                  </th>

                  <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                    SKU
                  </th>

                  <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                    Current Stock
                  </th>

                  <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                    Minimum Stock
                  </th>
                </tr>
              </thead>

              <tbody>
                {lowStock.map((item, index) => (
                  <tr
                    key={item.id || item.material_id || index}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      {getStockValue(item, [
                        "material_name",
                        "name",
                        "material",
                      ])}
                    </td>

                    <td className="px-6 py-4">
                      {getStockValue(item, [
                        "sku",
                        "material_code",
                      ])}
                    </td>

                    <td className="px-6 py-4 text-red-600 font-semibold">
                      {getStockValue(item, [
                        "stock_quantity",
                        "current_stock",
                        "quantity",
                        "stock",
                      ])}
                    </td>

                    <td className="px-6 py-4">
                      {getStockValue(item, [
                        "minimum_stock",
                        "min_stock",
                        "minimum_quantity",
                      ])}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inventory Transactions */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-800">
            Inventory Transactions
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            History of inventory stock movements.
          </p>
        </div>

        {loadingTransactions ? (
          <div className="p-6 text-gray-500">
            Loading inventory transactions...
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-6 text-gray-500">
            No inventory transactions found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                    ID
                  </th>

                  <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                    Material
                  </th>

                  <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                    Type
                  </th>

                  <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                    Quantity
                  </th>

                  <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                    Batch
                  </th>

                  <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                    Created At
                  </th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((item, index) => (
                  <tr
                    key={item.id || index}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      {getTransactionValue(item, [
                        "id",
                        "transaction_id",
                      ])}
                    </td>

                    <td className="px-6 py-4">
                      {getTransactionValue(item, [
                        "material_name",
                        "name",
                        "material",
                        "material_id",
                      ])}
                    </td>

                    <td className="px-6 py-4">
                      {getTransactionValue(item, [
                        "transaction_type",
                        "type",
                      ])}
                    </td>

                    <td className="px-6 py-4 font-medium">
                      {getTransactionValue(item, [
                        "quantity",
                        "qty",
                      ])}
                    </td>

                    <td className="px-6 py-4">
                      {getTransactionValue(item, [
                        "batch_id",
                        "production_batch_id",
                      ])}
                    </td>

                    <td className="px-6 py-4">
                      {getTransactionValue(item, [
                        "created_at",
                        "transaction_date",
                      ])}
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