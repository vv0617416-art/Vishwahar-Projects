
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  RefreshCw,
  ShieldCheck,
  Store,
} from "lucide-react";
import {
  getVendors,
  verifyVendor,
} from "../../api/vendors";

const emptyList = [];

export default function Vendors() {
  const [vendors, setVendors] = useState(emptyList);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  async function loadVendors() {
    try {
      setLoading(true);

      const data = await getVendors();

      setVendors(
        Array.isArray(data)
          ? data
          : data.items || data.vendors || []
      );
    } catch (error) {
      console.error(
        "Load vendors error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.detail ||
          "Unable to load vendors."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVendors();
  }, []);

  async function handleVerify(vendorId) {
    try {
      setProcessingId(vendorId);

      await verifyVendor(vendorId);

      toast.success("Vendor verification completed.");

      await loadVendors();
    } catch (error) {
      console.error(
        "Vendor verification error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.detail ||
          "Vendor verification failed."
      );
    } finally {
      setProcessingId(null);
    }
  }

  function isVendorVerified(vendor) {
    return (
      String(vendor.verification_status || "").toLowerCase() ===
      "verified"
    );
  }

  function getVerificationLabel(vendor) {
    const status = vendor.verification_status;

    if (!status) {
      return "Pending";
    }

    return String(status)
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  function getStatusClass(vendor) {
    if (isVendorVerified(vendor)) {
      return "bg-green-100 text-green-700";
    }

    if (
      String(vendor.verification_status || "").toLowerCase() ===
      "rejected"
    ) {
      return "bg-red-100 text-red-700";
    }

    return "bg-amber-100 text-amber-700";
  }

  if (loading) {
    return (
      <div className="page-vendors min-h-screen bg-white-100 flex items-center justify-center text-slate-700">
        <RefreshCw
          className="mr-2 animate-spin"
          size={20}
        />
        Loading vendors...
      </div>
    );
  }

  return (
    <div className="page-vendors min-h-screen space-y-6 bg-white-100 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Vendor Management
          </h1>

          <p className="mt-1 text-sm text-slate-600">
            Review vendor accounts and verification status.
          </p>
        </div>

        <button
          type="button"
          onClick={loadVendors}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <section className="overflow-hidden rounded-xl border border-red-200 bg-white shadow-sm">
        {vendors.length === 0 ? (
          <div className="p-10 text-center">
            <Store
              size={34}
              className="mx-auto text-slate-400"
            />

            <h2 className="mt-3 font-semibold text-slate-800">
              No vendors found
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Vendor accounts will appear here when available.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-red-50">
                <tr className="text-left text-slate-700">
                  <th className="px-5 py-3 font-semibold">
                    Vendor ID
                  </th>

                  <th className="px-5 py-3 font-semibold">
                    Vendor
                  </th>

                  <th className="px-5 py-3 font-semibold">
                    Email
                  </th>

                  <th className="px-5 py-3 font-semibold">
                    Verification
                  </th>

                  <th className="px-5 py-3 font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {vendors.map((vendor) => {
                  const verified = isVendorVerified(vendor);

                  return (
                    <tr
                      key={vendor.id}
                      className="transition hover:bg-red-50"
                    >
                      <td className="px-5 py-4 text-slate-700">
                        {vendor.id}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-800">
                        {vendor.company_name ||
                          vendor.name ||
                          "—"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {vendor.email || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                            vendor
                          )}`}
                        >
                          {getVerificationLabel(vendor)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {!verified && (
                          <button
                            type="button"
                            disabled={processingId === vendor.id}
                            onClick={() => handleVerify(vendor.id)}
                            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {processingId === vendor.id ? (
                              <RefreshCw
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <ShieldCheck size={16} />
                            )}

                            {processingId === vendor.id
                              ? "Verifying..."
                              : "Verify"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
