import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, BookOpen, Clock, Flame, ArrowRight } from 'lucide-react';
import { api } from '../api/client.js';
import { SeverityBadge, StatusBadge } from '../components/Badges.jsx';

const SEV_BAR_COLORS = {
  SEV1: 'bg-red-500',
  SEV2: 'bg-orange-500',
  SEV3: 'bg-amber-400',
  SEV4: 'bg-sky-500',
};

export function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getDashboardStats();
        setStats(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return <div className="text-slate-400 py-12 text-center">Loading operational metrics...</div>;
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">
        Failed to load dashboard: {error}
      </div>
    );
  }

  const { summary, bySeverity, byStatus, recentIncidents } = stats;
  const maxSev = Math.max(1, ...Object.values(bySeverity));

  const kpis = [
    {
      label: 'Active Critical (SEV1/2)',
      value: summary.activeCritical,
      icon: Flame,
      accent: 'text-red-400 bg-red-500/10 border-red-500/20',
    },
    {
      label: 'Active Incidents',
      value: summary.activeIncidents,
      icon: AlertTriangle,
      accent: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
    {
      label: 'Mean Time to Resolve',
      value: summary.mttrMinutes > 0 ? `${summary.mttrMinutes}m` : '—',
      icon: Clock,
      accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      label: 'Published Runbooks',
      value: summary.totalRunbooks,
      icon: BookOpen,
      accent: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Operational Overview</h1>
          <p className="text-sm text-slate-400">
            Real-time snapshot of production incidents, recovery speed, and runbook coverage.
          </p>
        </div>
        <Link
          to="/incidents"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors self-start"
        >
          Manage Incidents
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, accent }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 flex items-start justify-between"
          >
            <div>
              <div className="text-xs font-medium text-slate-400">{label}</div>
              <div className="mt-2 text-3xl font-bold text-white">{value}</div>
            </div>
            <div className={`rounded-lg border p-2.5 ${accent}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Incidents by Severity</h2>
          <div className="space-y-3.5">
            {Object.entries(bySeverity).map(([sev, count]) => (
              <div key={sev} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <SeverityBadge severity={sev} />
                  <span className="font-mono text-slate-300">{count}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${SEV_BAR_COLORS[sev]}`}
                    style={{ width: `${(count / maxSev) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Lifecycle Distribution</h2>
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(byStatus).map(([status, count]) => (
              <div
                key={status}
                className="rounded-lg border border-slate-800 bg-slate-950/60 p-4 flex flex-col justify-between"
              >
                <StatusBadge status={status} />
                <div className="mt-3 text-2xl font-bold text-white">{count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Incidents */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <h2 className="text-sm font-semibold text-white">Recent Incidents</h2>
          <Link to="/incidents" className="text-xs font-medium text-indigo-400 hover:text-indigo-300">
            View all →
          </Link>
        </div>

        {recentIncidents.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No incidents logged yet. Everything is running smoothly!
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {recentIncidents.map((inc) => (
              <Link
                key={inc._id}
                to={`/incidents/${inc._id}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3.5 hover:bg-slate-800/40 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <SeverityBadge severity={inc.severity} />
                    <span className="font-medium text-white truncate">{inc.title}</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    Service: <span className="text-slate-300 font-mono">{inc.service}</span> · Assignee:{' '}
                    {inc.assignee}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={inc.status} />
                  <span className="text-xs text-slate-500">
                    {new Date(inc.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
