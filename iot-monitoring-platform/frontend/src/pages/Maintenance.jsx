import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../lib/useFetch';
import { PRIORITIES, TASK_STATUSES, TASK_TRANSITIONS, can, fmtDate, fmtDateTime, isOverdue, paginate, titleCase } from '../lib/utils';
import { Async, Badge, ErrorBox, Field, FormButtons, Loading, Modal, PageHeader, Pagination, StatusBadge, confirmBox } from '../components/ui';
import TaskForm from '../components/TaskForm';

const SIZE = 10;
const ACTION_LABEL = { IN_PROGRESS: 'Start', COMPLETED: 'Complete', CANCELLED: 'Cancel' };

function CompleteModal({ task, onClose, onDone }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { notes: '' } });
  const submit = async ({ notes }) => {
    try { await api.updateTask(task.id, { status: 'COMPLETED', completion_notes: notes.trim() }); toast.success('Task completed'); onDone(); onClose(); } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <Modal open onClose={onClose} title="Complete task">
      <form onSubmit={handleSubmit(submit)} noValidate>
        <p className="mb-3 text-sm text-gray-600">{task.title}</p>
        <Field id="c_notes" label="Completion notes" error={errors.notes?.message}>
          <textarea id="c_notes" rows={4} className={`input ${errors.notes ? 'input-error' : ''}`} {...register('notes', { required: 'Describe the work that was completed', minLength: { value: 3, message: 'At least 3 characters' } })} />
        </Field>
        <FormButtons onCancel={onClose} submitting={isSubmitting} label="Mark completed" />
      </form>
    </Modal>
  );
}

function TaskDetail({ task, deviceName, who, onClose, canAct }) {
  const logs = useFetch(() => api.taskLogs(task.id), [task.id]);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
  const submit = async (v) => {
    try {
      await api.addTaskLog(task.id, {
        work_performed: v.work_performed.trim(), spare_parts_used: v.spare_parts_used.trim() || null,
        labor_cost: v.labor_cost === '' ? null : Number(v.labor_cost), parts_cost: v.parts_cost === '' ? null : Number(v.parts_cost), notes: v.notes.trim() || null,
      });
      toast.success('Maintenance log added');
      reset({ work_performed: '', spare_parts_used: '', labor_cost: '', parts_cost: '', notes: '' });
      logs.refresh();
    } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <Modal open onClose={onClose} title={task.title}>
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap gap-1"><StatusBadge kind="task" value={task.status} /><StatusBadge kind="priority" value={task.priority} />{isOverdue(task) && <Badge tone="red">Overdue</Badge>}</div>
        {task.description && <p>{task.description}</p>}
        <ul className="space-y-1">
          <li>Device: <Link to={`/devices/${task.device_id}`} className="text-blue-600 underline">{deviceName(task.device_id)}</Link></li>
          <li>Assigned to: {task.assigned_to ? who(task.assigned_to) : 'Unassigned'}</li>
          <li>Due: {fmtDate(task.due_date)}</li>
          {task.completed_at && <li>Completed: {fmtDateTime(task.completed_at)}</li>}
          {task.completion_notes && <li>Completion notes: {task.completion_notes}</li>}
        </ul>

        <div>
          <h3 className="mb-2 font-semibold">Work log</h3>
          {logs.error ? <ErrorBox message={logs.error} onRetry={logs.reload} /> : !logs.data ? <Loading /> : logs.data.length === 0 ? <p className="text-gray-500">No work logged yet.</p> : (
            <ul className="space-y-2">
              {logs.data.map((l) => (
                <li key={l.id} className="rounded border border-gray-200 p-2">
                  <p>{l.work_performed}</p>
                  {l.spare_parts_used && <p className="text-gray-500">Parts: {l.spare_parts_used}</p>}
                  <p className="text-xs text-gray-500">{who(l.technician_id)} - {fmtDateTime(l.logged_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {canAct && !['COMPLETED', 'CANCELLED'].includes(task.status) && (
          <form onSubmit={handleSubmit(submit)} className="space-y-3 border-t border-gray-200 pt-3" noValidate>
            <h3 className="font-semibold">Add work log</h3>
            <Field id="l_work" label="Work performed" error={errors.work_performed?.message}>
              <textarea id="l_work" rows={2} className={`input ${errors.work_performed ? 'input-error' : ''}`} {...register('work_performed', { required: 'Describe the work performed', minLength: { value: 2, message: 'At least 2 characters' } })} />
            </Field>
            <Field id="l_parts" label="Spare parts used"><input id="l_parts" className="input" {...register('spare_parts_used')} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field id="l_labor" label="Labor cost" error={errors.labor_cost?.message}><input id="l_labor" type="number" step="0.01" className="input" {...register('labor_cost', { min: { value: 0, message: 'Cannot be negative' } })} /></Field>
              <Field id="l_pc" label="Parts cost" error={errors.parts_cost?.message}><input id="l_pc" type="number" step="0.01" className="input" {...register('parts_cost', { min: { value: 0, message: 'Cannot be negative' } })} /></Field>
            </div>
            <Field id="l_notes" label="Notes"><textarea id="l_notes" rows={2} className="input" {...register('notes')} /></Field>
            <button className="btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Adding...' : 'Add log'}</button>
          </form>
        )}
      </div>
    </Modal>
  );
}

export default function Maintenance() {
  const { user } = useAuth();
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [detail, setDetail] = useState(null);
  const [completing, setCompleting] = useState(null);

  const query = useMemo(() => (status ? { status } : {}), [status]);
  const tasks = useFetch(() => api.tasks(query), [query], { live: true });
  const devices = useFetch(() => api.devices(), []);
  const users = useFetch(() => api.users(), []);
  const deviceName = (id) => devices.data?.find((d) => d.id === id)?.name || `Device #${id}`;
  const who = (id) => users.data?.find((u) => u.id === id)?.name || (id ? `User #${id}` : '-');
  const canAct = can.operate(user);

  const overdueCount = (tasks.data || []).filter(isOverdue).length;
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (tasks.data || [])
      .filter((t) => (!priority || t.priority === priority) && (!overdueOnly || isOverdue(t)) && (!n || t.title.toLowerCase().includes(n) || deviceName(t.device_id).toLowerCase().includes(n)))
      .sort((a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999'));
  }, [tasks.data, q, priority, overdueOnly, devices.data]); // eslint-disable-line react-hooks/exhaustive-deps
  const pg = paginate(rows, page, SIZE);
  const reset = (fn) => (v) => { fn(v); setPage(1); };

  const move = async (t, next) => {
    if (next === 'COMPLETED') return setCompleting(t);
    if (next === 'CANCELLED' && !confirmBox('Cancel this task? A cancelled task cannot be reopened.')) return;
    try { await api.updateTask(t.id, { status: next }); toast.success(next === 'CANCELLED' ? 'Task cancelled' : 'Task started'); tasks.refresh(); } catch (e) { toast.error(errMsg(e)); }
  };
  const liveDetail = (detail && (tasks.data || []).find((t) => t.id === detail.id)) || detail;

  return (
    <>
      <PageHeader title="Maintenance" actions={canAct && <button className="btn-primary" onClick={() => setCreating(true)}>New task</button>} />

      {overdueCount > 0 && (
        <p className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700" role="status">
          {overdueCount} {overdueCount === 1 ? 'task is' : 'tasks are'} overdue.{' '}
          <button className="underline" onClick={() => reset(setOverdueOnly)(!overdueOnly)}>{overdueOnly ? 'Show all' : 'Show overdue only'}</button>
        </p>
      )}

      <div className="mb-3 flex flex-wrap gap-2">
        <input aria-label="Search" className="input w-full sm:w-64" placeholder="Search task or device" value={q} onChange={(e) => reset(setQ)(e.target.value)} />
        <select aria-label="Status" className="input w-auto" value={status} onChange={(e) => reset(setStatus)(e.target.value)}>
          <option value="">All statuses</option>
          {TASK_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
        </select>
        <select aria-label="Priority" className="input w-auto" value={priority} onChange={(e) => reset(setPriority)(e.target.value)}>
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{titleCase(p)}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <Async state={tasks} isEmpty={() => rows.length === 0} empty={tasks.data?.length ? 'No tasks match your filters.' : 'No maintenance tasks.'}>
          {() => (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead className="border-b border-gray-200 bg-gray-50">
                    <tr><th className="th">Task</th><th className="th">Device</th><th className="th">Priority</th><th className="th">Status</th><th className="th">Assignee</th><th className="th">Due</th>{canAct && <th className="th">Actions</th>}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pg.rows.map((t) => (
                      <tr key={t.id}>
                        <td className="td"><button className="text-left text-blue-600 hover:underline" onClick={() => setDetail(t)}>{t.title}</button></td>
                        <td className="td">{deviceName(t.device_id)}</td>
                        <td className="td"><StatusBadge kind="priority" value={t.priority} /></td>
                        <td className="td"><StatusBadge kind="task" value={t.status} /></td>
                        <td className="td">{t.assigned_to ? who(t.assigned_to) : 'Unassigned'}</td>
                        <td className={`td ${isOverdue(t) ? 'text-red-600' : ''}`}>{fmtDate(t.due_date)}{isOverdue(t) && ' (overdue)'}</td>
                        {canAct && (
                          <td className="td">
                            <div className="flex gap-1">
                              {TASK_TRANSITIONS[t.status].map((n) => <button key={n} className="btn-light" onClick={() => move(t, n)}>{ACTION_LABEL[n]}</button>)}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={pg.page} pages={pg.pages} total={pg.total} onPage={setPage} />
            </>
          )}
        </Async>
      </div>

      <TaskForm open={creating} onClose={() => setCreating(false)} onSaved={tasks.refresh} />
      {liveDetail && <TaskDetail task={liveDetail} deviceName={deviceName} who={who} canAct={canAct} onClose={() => setDetail(null)} />}
      {completing && <CompleteModal task={completing} onClose={() => setCompleting(null)} onDone={tasks.refresh} />}
    </>
  );
}
