import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Trash2, BookOpen, ExternalLink } from 'lucide-react';
import { api } from '../api/client.js';
import { SeverityBadge, StatusBadge } from '../components/Badges.jsx';
import { Modal } from '../components/Modal.jsx';

const EMPTY_FORM = {
  title: '',
  description: '',
  service: '',
  severity: 'SEV2',
  status: 'Open',
  assignee: '',
  runbook: '',
};

export function IncidentsPage() {
  const [incidents, setIncidents] = useState([]);
  const [runbooks, setRunbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [incData, rbData] = await Promise.all([
        api.listIncidents({
          search: search.trim(),
          severity: severityFilter,
          status: statusFilter,
        }),
        api.listRunbooks(),
      ]);
      setIncidents(incData.incidents);
      setRunbooks(rbData.runbooks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [severityFilter, statusFilter]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadData();
  }

  async function handleCreate(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await api.createIncident({
        ...form,
        runbook: form.runbook || null,
      });
      setModalOpen(false);
      setForm(EMPTY_FORM);
      await loadData();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this incident permanently?')) return;
    try {
      await api.deleteIncident(id);
      setIncidents((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Incidents</h1>
          <p className="text-sm text-slate-400">
            Track active outages, assign responders, and link operational runbooks.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_FORM);
            setFormError('');
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors self-start"
        >
          <Plus className="h-4 w-4" />
          Report Incident
        </button>
      </div>

      {/* Filters */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col md:flex-row gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5"
      >
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, service, or assignee..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Severities</option>
          <option value="SEV1">SEV1 (Critical)</option>
          <option value="SEV2">SEV2 (High)</option>
          <option value="SEV3">SEV3 (Medium)</option>
          <option value="SEV4">SEV4 (Low)</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Investigating">Investigating</option>
          <option value="Mitigated">Mitigated</option>
          <option value="Resolved">Resolved</option>
        </select>
        <button
          type="submit"
          className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 transition-colors"
        >
          Search
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* Incident List */}
      {loading ? (
        <div className="py-12 text-center text-slate-400">Loading incidents...</div>
      ) : incidents.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center text-slate-400">
          No incidents match your current filters.
        </div>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc) => (
            <div
              key={inc._id}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700 transition-colors"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <SeverityBadge severity={inc.severity} />
                  <StatusBadge status={inc.status} />
                  <Link
                    to={`/incidents/${inc._id}`}
                    className="font-semibold text-white hover:text-indigo-400 transition-colors"
                  >
                    {inc.title}
                  </Link>
                </div>
                <p className="text-sm text-slate-400 line-clamp-1">{inc.description}</p>
                <div className="flex items-center gap-4 flex-wrap text-xs text-slate-400">
                  <span>
                    Service: <strong className="font-mono text-slate-200">{inc.service}</strong>
                  </span>
                  <span>Assignee: {inc.assignee}</span>
                  {inc.runbook && (
                    <span className="inline-flex items-center gap-1 text-indigo-300">
                      <BookOpen className="h-3.5 w-3.5" />
                      {inc.runbook.title}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={`/incidents/${inc._id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700 transition-colors"
                >
                  Open
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(inc._id)}
                  title="Delete incident"
                  className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Incident Modal */}
      <Modal open={modalOpen} title="Report New Incident" onClose={() => setModalOpen(false)}>
        {formError && (
          <div className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
            {formError}
          </div>
        )}
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Incident Title</label>
            <input
              type="text"
              required
              minLength={3}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Elevated 502 errors on checkout gateway"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Affected Service</label>
              <input
                type="text"
                required
                minLength={2}
                value={form.service}
                onChange={(e) => setForm({ ...form, service: e.target.value })}
                placeholder="edge-gateway"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Severity</label>
              <select
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="SEV1">SEV1 — Critical Outage</option>
                <option value="SEV2">SEV2 — High Impact</option>
                <option value="SEV3">SEV3 — Medium</option>
                <option value="SEV4">SEV4 — Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Assignee (optional)</label>
              <input
                type="text"
                value={form.assignee}
                onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                placeholder="Defaults to you"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Linked Runbook</label>
              <select
                value={form.runbook}
                onChange={(e) => setForm({ ...form, runbook: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="">None</option>
                {runbooks.map((rb) => (
                  <option key={rb._id} value={rb._id}>
                    {rb.title} ({rb.service})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Impact Description</label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe symptoms, error rates, and affected regions..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {saving ? 'Creating...' : 'Create Incident'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
