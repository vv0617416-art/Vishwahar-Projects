
import { useState } from "react";
import { toast } from "react-toastify";
import { Upload, FileText, Trash2, ExternalLink } from "lucide-react";

import {
  uploadDeviceDocument,
  deleteDeviceDocument,
} from "../services/deviceService";

export default function DeviceDocumentUpload({ device, onUpdated }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      toast.warning("Please select a document");
      return;
    }

    if (!device?.id) {
      toast.error("Device ID is missing");
      return;
    }

    setLoading(true);

    try {
      const result = await uploadDeviceDocument(device.id, file);

      toast.success("Document uploaded successfully");
      setFile(null);

      if (onUpdated) {
        onUpdated({
          ...device,
          document_url: result.document_url,
          document_public_id: result.document_public_id,
        });
      }
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Document upload failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this device document?")) return;

    setLoading(true);

    try {
      await deleteDeviceDocument(device.id);

      toast.success("Document deleted successfully");

      if (onUpdated) {
        onUpdated({
          ...device,
          document_url: null,
          document_public_id: null,
        });
      }
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Document deletion failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <FileText size={20} className="text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-800">
          Device Document
        </h3>
      </div>

      {device?.document_url ? (
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <a
            href={device.document_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-blue-600 hover:underline"
          >
            <ExternalLink size={16} />
            View uploaded document
          </a>

          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      ) : (
        <p className="mb-4 text-sm text-gray-500">
          No document uploaded for this device.
        </p>
      )}

      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        onChange={(event) => setFile(event.target.files?.[0] || null)}
        className="mb-3 block w-full rounded-lg border border-gray-300 p-2 text-sm"
      />

      <p className="mb-3 text-xs text-gray-500">
        Supported: PDF, JPEG, PNG, WebP. Maximum size: 10 MB.
      </p>

      <button
        type="button"
        onClick={handleUpload}
        disabled={loading || !file}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Upload size={16} />
        {loading ? "Uploading..." : "Upload Document"}
      </button>
    </div>
  );
}
