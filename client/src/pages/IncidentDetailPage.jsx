import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, Clock, Send } from 'lucide-react';
import { api } from '../api/client.js';
import { SeverityBadge, StatusBadge } from '../components/Badges.jsx';

const STATUSES = ['Open', 'Investigating', 'Mitigated', 'Resolved'];
const SEVERITIES = ['SEV1', 'SEV2', 'SEV3', 'SEV4'];

export function IncidentDetailPage() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [runbooks, setRunbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [noteMessage, setNoteMessage] = useState('');
  const [noteType, setNoteType] = useState('action');
  const [posting, setPosting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState({});

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [incRes, rbRes] = await Promise.all([api.getIncident(id), api.listRunbooks()]);
      setIncident(incRes.incident);
      setRunbooks(rbRes.runbooks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleStatusChange(newStatus) {
    if (!incident || incident.status === newStatus) return;
    setUpdating(true);
    try {
      const { incident: updated } = await api.updateIncident(id, { status: newStatus });
      setIncident(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  async function handleSeverityChange(newSeverity) {
    if (!incident || incident.severity === newSeverity) return;
    setUpdating(true);
    try {
      const { incident: updated } = await api.updateIncident(id, { severity: newSeverity });
      setIncident(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  async function handleRunbookChange(runbookId) {
    setUpdating(true);
    try {
      const { incident: updated } = await api.updateIncident(id, {
        runbook: runbookId || null,
      });
      setIncident(updated);
      setCheckedSteps({});
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  async function handleAddTimeline(e) {
    e.preventDefault();
    if (!noteMessage.trim()) return;
    setPosting(true);
    try {
      const { incident: updated } = await api.addTimelineEntry(id, {
        message: noteMessage.trim(),
        type: noteType,
      });
      setIncident(updated);
      setNoteMessage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setPosting(false);
    }
  }

  if (loading) {
    return <div className="py-12 text-center text-slate-400">Loading incident details...</div>;
  }

  if (!incident) {
    return (
      <div className="space-y-4">
        <Link to="/incidents" className="inline-flex items-center gap-1.5 text-sm text-indigo-400">
          <ArrowLeft className="h-4 w-4" /> Back to Incidents
        </Link>
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">
          {error || 'Incident not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/incidents"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Incidents
      </Link>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* Header Card */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <SeverityBadge severity={incident.severity} />
          <StatusBadge status={incident.status} />
          <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-300">
            {incident.service}
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-white">{incident.title}</h1>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">{incident.description}</p>
        </div>

        <div className="flex flex-wrap gap-6 text-xs text-slate-400 pt-2 border-t border-slate-800">
          <span>
            Assignee: <strong className="text-slate-200">{incident.assignee}</strong>
          </span>
          <span>Opened: {new Date(incident.createdAt).toLocaleString()}</span>
          {incident.resolvedAt && (
            <span className="text-emerald-400">
              Resolved: {new Date(incident.resolvedAt).toLocaleString()}
            </span>
          )}
        </div>

        {/* Status Transition Workflow */}
        <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400 mr-1">Transition Status:</span>
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              disabled={updating || incident.status === st}
              onClick={() => handleStatusChange(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                incident.status === st
                  ? 'bg-indigo-600 text-white cursor-default'
                  : 'border border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-800 disabled:opacity-50'
              }`}
            >
              {st}
            </button>
          ))}

          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-xs font-medium text-slate-400">Severity:</span>
            <select
              value={incident.severity}
              disabled={updating}
              onChange={(e) => handleSeverityChange(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50"
            >
              {SEVERITIES.map((sev) => (
                <option key={sev} value={sev}>
                  {sev}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main 2-column grid: Timeline + Linked Runbook */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Root-Cause Timeline */}
        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-indigo-400" />
            <h2 className="text-base font-semibold text-white">Root-Cause Timeline</h2>
          </div>

          <form onSubmit={handleAddTimeline} className="space-y-2.5">
            <div className="flex gap-2">
              <select
                value={noteType}
                onChange={(e) => setNoteType(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="action">Action Taken</option>
                <option value="note">Investigation Note</option>
              </select>
              <input
                type="text"
                value={noteMessage}
                onChange={(e) => setNoteMessage(e.target.value)}
                placeholder="Log a finding, mitigation step, or rollback..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={posting || !noteMessage.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                Post
              </button>
            </div>
          </form>

          <div className="space-y-3 border-l border-slate-800 pl-4 ml-2">
            {[...incident.timeline].reverse().map((entry) => (
              <div
                key={entry._id}
                className="relative rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5"
              >
                <span
                  className={`absolute -left-[21px] top-4 h-2.5 w-2.5 rounded-full border-2 border-slate-950 ${
                    entry.type === 'status_change'
                      ? 'bg-indigo-400'
                      : entry.type === 'action'
                      ? 'bg-emerald-400'
                      : 'bg-slate-400'
                  }`}
                />
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1">
                  <span className="font-medium text-slate-200">{entry.author}</span>
                  <span>{new Date(entry.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-sm text-slate-300">{entry.message}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Linked Runbook Panel */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4 h-fit">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-indigo-400" />
              <h2 className="text-base font-semibold text-white">Linked Runbook</h2>
            </div>
          </div>

          <select
            value={incident.runbook?._id || ''}
            disabled={updating}
            onChange={(e) => handleRunbookChange(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="">No runbook attached</option>
            {runbooks.map((rb) => (
              <option key={rb._id} value={rb._id}>
                {rb.title} ({rb.service})
              </option>
            ))}
          </select>

          {incident.runbook ? (
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div>
                <h3 className="font-semibold text-sm text-white">{incident.runbook.title}</h3>
                <p className="mt-1 text-xs text-slate-400">{incident.runbook.summary}</p>
              </div>
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-300">Recovery Checklist:</div>
                {incident.runbook.steps?.map((step, idx) => {
                  const checked = Boolean(checkedSteps[idx]);
                  return (
                    <label
                      key={idx}
                      className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-xs cursor-pointer transition-colors ${
                        checked
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200 line-through'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className="mt-0.5 accent-emerald-500"
                      />
                      <span>{step}</span>
                    </label>
                  );
                })}
              </div>
              {incident.runbook.steps?.length > 0 &&
                incident.runbook.steps.every((_, i) => checkedSteps[i]) && (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                    <CheckCircle2 className="h-4 w-4" /> All runbook steps verified!
                  </div>
                )}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Attach a troubleshooting playbook above so on-call responders can follow verified recovery steps.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
