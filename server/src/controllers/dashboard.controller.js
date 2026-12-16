import { Incident, SEVERITIES, STATUSES } from '../models/Incident.js';
import { Runbook } from '../models/Runbook.js';

export async function getDashboardStats(req, res, next) {
  try {
    const [
      totalIncidents,
      totalRunbooks,
      severityAgg,
      statusAgg,
      resolvedIncidents,
      recentIncidents,
    ] = await Promise.all([
      Incident.countDocuments(),
      Runbook.countDocuments(),
      Incident.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
      Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Incident.find({ status: 'Resolved', resolvedAt: { $ne: null } }).select('createdAt resolvedAt'),
      Incident.find()
        .populate('runbook', 'title service')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const bySeverity = Object.fromEntries(SEVERITIES.map((s) => [s, 0]));
    for (const item of severityAgg) {
      if (item._id in bySeverity) bySeverity[item._id] = item.count;
    }

    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const item of statusAgg) {
      if (item._id in byStatus) byStatus[item._id] = item.count;
    }

    // Calculate Mean Time to Resolve (MTTR) in minutes
    let mttrMinutes = 0;
    if (resolvedIncidents.length > 0) {
      const totalMs = resolvedIncidents.reduce((acc, inc) => {
        const diff = new Date(inc.resolvedAt).getTime() - new Date(inc.createdAt).getTime();
        return acc + Math.max(diff, 0);
      }, 0);
      mttrMinutes = Math.round(totalMs / resolvedIncidents.length / 60000);
    }

    const activeIncidents = totalIncidents - byStatus.Resolved;
    const activeCritical = await Incident.countDocuments({
      severity: { $in: ['SEV1', 'SEV2'] },
      status: { $ne: 'Resolved' },
    });

    return res.json({
      summary: {
        totalIncidents,
        activeIncidents,
        activeCritical,
        resolvedIncidents: byStatus.Resolved,
        totalRunbooks,
        mttrMinutes,
      },
      bySeverity,
      byStatus,
      recentIncidents,
    });
  } catch (err) {
    return next(err);
  }
}
