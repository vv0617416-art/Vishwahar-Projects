
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useFetch } from '../lib/useFetch';
import {
  SENSORS,
  TIME_RANGES,
  fmtDate,
  isOverdue,
  timeAgo,
} from '../lib/utils';
import {
  Async,
  Card,
  ErrorBox,
  Loading,
  PageHeader,
  StatusBadge,
} from '../components/ui';
import {
  SensorChart,
  SeverityBars,
  StatusPie,
} from '../components/charts';

function Kpi({ label, value, note }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value ?? '-'}</p>
      {note && (
        <p className="mt-1 text-xs text-gray-500">{note}</p>
      )}
    </div>
  );
}

export default function Dashboard() {
  const stats = useFetch(api.stats, [], { live: true });
  const devices = useFetch(
    () => api.devices(),
    [],
    { live: true }
  );
  const alerts = useFetch(
    () => api.alerts(),
    [],
    { live: true }
  );
  const tasks = useFetch(
    () => api.tasks(),
    [],
    { live: true }
  );

  const [deviceId, setDeviceId] = useState('');
  const [sensor, setSensor] = useState('temperature');
  const [range, setRange] = useState('1h');

  const deviceList = devices.data || [];
  const alertList = alerts.data || [];
  const taskList = tasks.data || [];

  useEffect(() => {
    if (!deviceId && deviceList.length > 0) {
      const first =
        deviceList.find(
          (device) => device.is_active && device.last_seen_at
        ) || deviceList[0];

      setDeviceId(String(first.id));
    }
  }, [deviceList, deviceId]);

  const readings = useFetch(
    () =>
      deviceId
        ? api.deviceReadings(deviceId, 3)
        : Promise.resolve([]),
    [deviceId],
    { live: true }
  );

  const device = deviceList.find(
    (item) => String(item.id) === deviceId
  );

  const selectedRange = TIME_RANGES.find(
    (item) => item.key === range
  );

  const rangeMs = selectedRange?.ms ?? 60 * 60 * 1000;

  const active = useMemo(
    () => alertList.filter(
      (alert) => alert.status !== 'RESOLVED'
    ),
    [alertList]
  );

  const overdue = useMemo(
    () => taskList.filter(isOverdue),
    [taskList]
  );

  const deviceName = (id) =>
    deviceList.find((item) => item.id === id)?.name
    || `Device #${id}`;

  const dashboardStats = stats.data;

  return (
    <>
      <PageHeader title="Dashboard" />

      {/* Dashboard statistics */}
      {stats.error ? (
        <div className="card mb-4">
          <ErrorBox
            message={stats.error}
            onRetry={stats.reload}
          />
        </div>
      ) : !dashboardStats ? (
        <div className="mb-4">
          <Loading />
        </div>
      ) : (
        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Kpi
            label="Total devices"
            value={dashboardStats.total_devices}
            note={`${dashboardStats.offline_devices} offline`}
          />

          <Kpi
            label="Online devices"
            value={dashboardStats.online_devices}
          />

          <Kpi
            label="Critical alerts"
            value={dashboardStats.critical_alerts}
            note={`${dashboardStats.open_alerts} open in total`}
          />

          <Kpi
            label="Maintenance pending"
            value={dashboardStats.pending_maintenance_tasks}
            note={`${overdue.length} overdue`}
          />
        </div>
      )}

      {/* Live sensor readings */}
      <Card
        className="mb-4"
        title="Live sensor readings"
        actions={
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Device"
              className="input w-auto"
              value={deviceId}
              onChange={(event) =>
                setDeviceId(event.target.value)
              }
              disabled={deviceList.length === 0}
            >
              {deviceList.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Sensor"
              className="input w-auto"
              value={sensor}
              onChange={(event) =>
                setSensor(event.target.value)
              }
            >
              {Object.entries(SENSORS).map(([key, value]) => (
                <option key={key} value={key}>
                  {value.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Time range"
              className="input w-auto"
              value={range}
              onChange={(event) =>
                setRange(event.target.value)
              }
            >
              {TIME_RANGES.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        }
      >
        {devices.error ? (
          <ErrorBox
            message={devices.error}
            onRetry={devices.reload}
          />
        ) : devices.loading && !devices.data ? (
          <Loading />
        ) : deviceList.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">
            No devices registered yet.{' '}
            <Link
              className="text-blue-600 underline"
              to="/devices"
            >
              View devices
            </Link>
          </p>
        ) : readings.error ? (
          <ErrorBox
            message={readings.error}
            onRetry={readings.reload}
          />
        ) : readings.loading && !readings.data ? (
          <Loading />
        ) : (
          <>
            {device && (
              <p className="mb-2 text-xs text-gray-500">
                Last seen {timeAgo(device.last_seen_at)}
              </p>
            )}

            <SensorChart
              readings={readings.data || []}
              sensor={sensor}
              device={device}
              rangeMs={rangeMs}
            />
          </>
        )}
      </Card>

      {/* Device health and active alerts */}
      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <Card title="Device health">
          {devices.error ? (
            <ErrorBox
              message={devices.error}
              onRetry={devices.reload}
            />
          ) : devices.loading && !devices.data ? (
            <Loading />
          ) : (
            <StatusPie devices={deviceList} />
          )}
        </Card>

        <Card title="Active alerts by severity">
          {alerts.error ? (
            <ErrorBox
              message={alerts.error}
              onRetry={alerts.reload}
            />
          ) : alerts.loading && !alerts.data ? (
            <Loading />
          ) : (
            <SeverityBars alerts={active} />
          )}
        </Card>
      </div>

      {/* Recent alerts and overdue maintenance */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card
          title="Recent alerts"
          actions={
            <Link
              className="text-sm text-blue-600 underline"
              to="/alerts"
            >
              View all
            </Link>
          }
        >
          <Async
            state={alerts}
            isEmpty={(list) => list.length === 0}
            empty="No alerts yet."
          >
            {(list) => (
              <ul className="divide-y divide-gray-100 text-sm">
                {list.slice(0, 6).map((alert) => (
                  <li
                    key={alert.id}
                    className="flex items-center justify-between gap-2 py-2"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/alerts/${alert.id}`}
                        className="block truncate text-blue-600 hover:underline"
                      >
                        {alert.title}
                      </Link>

                      <p className="text-xs text-gray-500">
                        {deviceName(alert.device_id)} -{' '}
                        {timeAgo(alert.triggered_at)}
                      </p>
                    </div>

                    <div className="flex gap-1">
                      <StatusBadge
                        kind="severity"
                        value={alert.severity}
                      />
                      <StatusBadge
                        kind="alert"
                        value={alert.status}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Async>
        </Card>

        <Card
          title="Overdue maintenance"
          actions={
            <Link
              className="text-sm text-blue-600 underline"
              to="/maintenance"
            >
              View all
            </Link>
          }
        >
          <Async
            state={tasks}
            isEmpty={() => overdue.length === 0}
            empty="Nothing overdue."
          >
            {() => (
              <ul className="divide-y divide-gray-100 text-sm">
                {overdue.slice(0, 6).map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-2 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate">
                        {task.title}
                      </p>

                      <p className="text-xs text-gray-500">
                        {deviceName(task.device_id)} - due{' '}
                        {fmtDate(task.due_date)}
                      </p>
                    </div>

                    <StatusBadge
                      kind="priority"
                      value={task.priority}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Async>
        </Card>
      </div>
    </>
  );
}
