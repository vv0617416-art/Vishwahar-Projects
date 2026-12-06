
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  FileText,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { toast } from 'react-toastify';

import { api, API_URL, TOKEN_KEY } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../lib/useFetch';
import {
  DEVICE_STATUSES,
  can,
  paginate,
  titleCase,
} from '../lib/utils';
import { Async, PageHeader, Pagination } from '../components/ui';
import { DeviceStatus, LastSeen } from '../components/DeviceBits';
import DeviceForm from '../components/DeviceForm';

const SIZE = 10;

const SORTS = {
  newest: (a, b) => b.id - a.id,
  name: (a, b) => a.name.localeCompare(b.name),
  recent: (a, b) =>
    (b.last_seen_at || '').localeCompare(a.last_seen_at || ''),
};

async function readResponse(response) {
  const result = await response.json().catch(() => ({}));

  if (response.status === 401) {
    throw new Error(
      'Session expired or token invalid. Please log out and log in again.'
    );
  }

  if (response.status === 403) {
    throw new Error(
      'You do not have permission to manage device documents.'
    );
  }

  if (!response.ok) {
    throw new Error(
      result.detail || result.message || 'Request failed.'
    );
  }

  return result;
}

function DeviceDocument({ device, canManage, onUpdated }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const getToken = () => localStorage.getItem(TOKEN_KEY);

  const handleUpload = async () => {
    if (!file) {
      toast.warning('Please select a document first.');
      return;
    }

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PDF, JPEG, PNG and WebP files are allowed.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must not exceed 10 MB.');
      return;
    }

    const token = getToken();

    if (!token) {
      toast.error('Login token not found. Please log in again.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/devices/${device.id}/documents`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const result = await readResponse(response);

      toast.success('Document uploaded successfully.');
      setFile(null);
      setExpanded(false);

      onUpdated(device.id, {
        document_url: result.document_url,
        document_public_id: result.document_public_id,
      });
    } catch (error) {
      toast.error(error.message || 'Document upload failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete the document for ${device.name}?`)) {
      return;
    }

    const token = getToken();

    if (!token) {
      toast.error('Login token not found. Please log in again.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/devices/${device.id}/documents`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await readResponse(response);

      toast.success('Document deleted successfully.');

      onUpdated(device.id, {
        document_url: null,
        document_public_id: null,
      });
    } catch (error) {
      toast.error(error.message || 'Document deletion failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      {device.document_url ? (
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={device.document_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-blue-600 hover:underline"
          >
            <ExternalLink size={15} />
            View document
          </a>

          {canManage && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 size={14} />
              {loading ? 'Deleting...' : 'Delete'}
            </button>
          )}
        </div>
      ) : (
        <p className="text-xs text-gray-500">
          No document uploaded
        </p>
      )}

      {canManage && (
        <>
          <button
            type="button"
            onClick={() => setExpanded((previous) => !previous)}
            className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline"
          >
            <FileText size={15} />
            {expanded ? 'Close document upload' : 'Manage document'}
          </button>

          {expanded && (
            <div className="max-w-sm space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(event) =>
                  setFile(event.target.files?.[0] || null)
                }
                className="block w-full text-xs"
                disabled={loading}
              />

              <p className="text-xs text-gray-500">
                PDF, JPEG, PNG or WebP. Maximum 10 MB.
              </p>

              <button
                type="button"
                onClick={handleUpload}
                disabled={loading || !file}
                className="btn-primary inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Upload size={15} />
                {loading ? 'Uploading...' : 'Upload document'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function Devices() {
  const { user } = useAuth();

  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [siteId, setSiteId] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [documentUpdates, setDocumentUpdates] = useState({});

  const params = useMemo(
    () => ({
      ...(status && { status }),
      ...(siteId && { site_id: siteId }),
    }),
    [status, siteId]
  );

  const devices = useFetch(() => api.devices(params), [params], {
    live: true,
  });

  const sites = useFetch(() => api.sites(), []);

  const siteName = (id) =>
    sites.data?.find((site) => site.id === id)?.name || `Site #${id}`;

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();

    return (devices.data || [])
      .map((device) => ({
        ...device,
        ...(documentUpdates[device.id] || {}),
      }))
      .filter(
        (device) =>
          !needle ||
          [
            device.name,
            device.device_code,
            device.location,
            device.device_type,
          ].some((value) =>
            (value || '').toLowerCase().includes(needle)
          )
      )
      .sort(SORTS[sort]);
  }, [devices.data, q, sort, documentUpdates]);

  const pg = paginate(filtered, page, SIZE);

  const reset = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const updateDeviceDocument = (deviceId, updates) => {
    setDocumentUpdates((previous) => ({
      ...previous,
      [deviceId]: {
        ...(previous[deviceId] || {}),
        ...updates,
      },
    }));
  };

  return (
    <>
      <PageHeader
        title="Devices"
        actions={
          can.manage(user) && (
            <button
              className="btn-primary"
              onClick={() => setCreating(true)}
            >
              Register device
            </button>
          )
        }
      />

      <div className="mb-3 flex flex-wrap gap-2">
        <input
          aria-label="Search"
          className="input w-full sm:w-64"
          placeholder="Search name, code or location"
          value={q}
          onChange={(event) => reset(setQ)(event.target.value)}
        />

        <select
          aria-label="Status"
          className="input w-auto"
          value={status}
          onChange={(event) => reset(setStatus)(event.target.value)}
        >
          <option value="">All statuses</option>
          {DEVICE_STATUSES.map((deviceStatus) => (
            <option key={deviceStatus} value={deviceStatus}>
              {titleCase(deviceStatus)}
            </option>
          ))}
        </select>

        <select
          aria-label="Site"
          className="input w-auto"
          value={siteId}
          onChange={(event) => reset(setSiteId)(event.target.value)}
        >
          <option value="">All sites</option>
          {(sites.data || []).map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort"
          className="input w-auto"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="name">Name A-Z</option>
          <option value="recent">Last seen</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <Async
          state={devices}
          isEmpty={() => filtered.length === 0}
          empty={
            devices.data?.length
              ? 'No devices match your filters.'
              : 'No devices registered yet.'
          }
        >
          {() => (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-sm">
                  <thead className="border-b border-gray-200 bg-gray-50">
                    <tr>
                      <th className="th">Device</th>
                      <th className="th">Status</th>
                      <th className="th">Site / location</th>
                      <th className="th">Type</th>
                      <th className="th">Last seen</th>
                      <th className="th">Documents</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {pg.rows.map((device) => (
                      <tr key={device.id}>
                        <td className="td">
                          <Link
                            to={`/devices/${device.id}`}
                            className="text-blue-600 hover:underline"
                          >
                            {device.name}
                          </Link>
                          <p className="text-xs text-gray-500">
                            {device.device_code}
                          </p>
                        </td>

                        <td className="td">
                          <DeviceStatus device={device} />
                        </td>

                        <td className="td">
                          {siteName(device.site_id)}
                          <p className="text-xs text-gray-500">
                            {device.location}
                          </p>
                        </td>

                        <td className="td">{device.device_type}</td>

                        <td className="td">
                          <LastSeen device={device} />
                        </td>

                        <td className="td">
                          <DeviceDocument
                            device={device}
                            canManage={can.manage(user)}
                            onUpdated={updateDeviceDocument}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Pagination
                page={pg.page}
                pages={pg.pages}
                total={pg.total}
                onPage={setPage}
              />
            </>
          )}
        </Async>
      </div>

      <DeviceForm
        open={creating}
        onClose={() => setCreating(false)}
        onSaved={devices.reload}
      />
    </>
  );
}
