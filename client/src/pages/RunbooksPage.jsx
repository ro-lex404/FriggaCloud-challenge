import { useEffect, useState } from 'react';
import { BookOpen, Plus, Search, Trash2, Edit3 } from 'lucide-react';
import { api } from '../api/client.js';
import { Modal } from '../components/Modal.jsx';

const EMPTY_FORM = {
  title: '',
  service: '',
  summary: '',
  stepsText: '',
  tagsText: '',
};

export function RunbooksPage() {
  const [runbooks, setRunbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  async function loadRunbooks() {
    setLoading(true);
    setError('');
    try {
      const data = await api.listRunbooks({ search: search.trim() });
      setRunbooks(data.runbooks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRunbooks();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(rb) {
    setEditingId(rb._id);
    setForm({
      title: rb.title,
      service: rb.service,
      summary: rb.summary,
      stepsText: (rb.steps || []).join('\n'),
      tagsText: (rb.tags || []).join(', '),
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError('');
    const steps = form.stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const tags = form.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (steps.length === 0) {
      setFormError('Please add at least one recovery step (one per line).');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title,
        service: form.service,
        summary: form.summary,
        steps,
        tags,
      };
      if (editingId) {
        await api.updateRunbook(editingId, payload);
      } else {
        await api.createRunbook(payload);
      }
      setModalOpen(false);
      await loadRunbooks();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this runbook? Any linked incidents will be detached.')) return;
    try {
      await api.deleteRunbook(id);
      setRunbooks((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Runbooks</h1>
          <p className="text-sm text-slate-400">
            Reusable, step-by-step troubleshooting playbooks linked directly to production services.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors self-start"
        >
          <Plus className="h-4 w-4" />
          New Runbook
        </button>
      </div>

      {/* Search */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadRunbooks();
        }}
        className="flex gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5"
      >
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search runbooks by title, service, or tag..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Search
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-slate-400">Loading runbooks...</div>
      ) : runbooks.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center text-slate-400">
          No runbooks found. Create one to document repeatable recovery procedures.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {runbooks.map((rb) => (
            <div
              key={rb._id}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-indigo-400 shrink-0" />
                    <h2 className="font-semibold text-white">{rb.title}</h2>
                  </div>
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-300 shrink-0">
                    {rb.service}
                  </span>
                </div>

                <p className="text-sm text-slate-400">{rb.summary}</p>

                <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 bg-slate-950/60 rounded-lg border border-slate-800/80 p-3.5">
                  {rb.steps.map((step, i) => (
                    <li key={i} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                <div className="flex flex-wrap gap-1.5">
                  {rb.tags?.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-[11px] text-indigo-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(rb)}
                    title="Edit runbook"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(rb._id)}
                    title="Delete runbook"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Runbook' : 'Create Runbook'}
        onClose={() => setModalOpen(false)}
      >
        {formError && (
          <div className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
            {formError}
          </div>
        )}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Runbook Title</label>
              <input
                type="text"
                required
                minLength={3}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Redis Cache Eviction Storm"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Service</label>
              <input
                type="text"
                required
                minLength={2}
                value={form.service}
                onChange={(e) => setForm({ ...form, service: e.target.value })}
                placeholder="session-store"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Summary</label>
            <textarea
              required
              minLength={10}
              rows={2}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="When to use this playbook and expected outcome..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Recovery Steps (one step per line)
            </label>
            <textarea
              required
              rows={5}
              value={form.stepsText}
              onChange={(e) => setForm({ ...form, stepsText: e.target.value })}
              placeholder={'Inspect pod logs for OOMKilled events\nRoll back latest deployment\nVerify latency returns to baseline'}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white font-mono focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={form.tagsText}
              onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
              placeholder="redis, memory, caching"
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
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Runbook'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
