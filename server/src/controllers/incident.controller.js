import { Incident } from '../models/Incident.js';
import { Runbook } from '../models/Runbook.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listIncidents(req, res, next) {
  try {
    const { status, severity, service, search } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (service) filter.service = new RegExp(escapeRegex(service), 'i');
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { service: regex }, { assignee: regex }];
    }

    const incidents = await Incident.find(filter)
      .populate('runbook', 'title service')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    return res.json({ incidents });
  } catch (err) {
    return next(err);
  }
}

export async function getIncidentById(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('runbook')
      .populate('createdBy', 'name email');

    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    return res.json({ incident });
  } catch (err) {
    return next(err);
  }
}

export async function createIncident(req, res, next) {
  try {
    const { title, description, service, severity, status, assignee, runbook } = req.body;

    if (runbook) {
      const runbookExists = await Runbook.exists({ _id: runbook });
      if (!runbookExists) {
        return res.status(400).json({ error: 'Linked runbook does not exist' });
      }
    }

    const initialStatus = status || 'Open';
    const incident = await Incident.create({
      title,
      description,
      service,
      severity,
      status: initialStatus,
      assignee: assignee || req.user.name,
      runbook: runbook || null,
      resolvedAt: initialStatus === 'Resolved' ? new Date() : null,
      createdBy: req.user._id,
      timeline: [
        {
          message: `Incident created with severity ${severity || 'SEV3'} and status ${initialStatus}`,
          type: 'status_change',
          author: req.user.name,
        },
      ],
    });

    await incident.populate([
      { path: 'runbook', select: 'title service' },
      { path: 'createdBy', select: 'name email' },
    ]);

    return res.status(201).json({ incident });
  } catch (err) {
    return next(err);
  }
}

export async function updateIncident(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const updates = req.body;

    if (updates.runbook) {
      const runbookExists = await Runbook.exists({ _id: updates.runbook });
      if (!runbookExists) {
        return res.status(400).json({ error: 'Linked runbook does not exist' });
      }
    }

    const previousStatus = incident.status;
    Object.assign(incident, updates);

    // Track status transitions in timeline and maintain resolvedAt timestamp for MTTR
    if (updates.status && updates.status !== previousStatus) {
      incident.timeline.push({
        message: `Status changed from ${previousStatus} to ${updates.status}`,
        type: 'status_change',
        author: req.user.name,
      });

      if (updates.status === 'Resolved') {
        incident.resolvedAt = new Date();
      } else if (previousStatus === 'Resolved') {
        incident.resolvedAt = null;
      }
    }

    await incident.save();
    await incident.populate([
      { path: 'runbook' },
      { path: 'createdBy', select: 'name email' },
    ]);

    return res.json({ incident });
  } catch (err) {
    return next(err);
  }
}

export async function addTimelineEntry(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    incident.timeline.push({
      message: req.body.message,
      type: req.body.type || 'note',
      author: req.user.name,
    });

    await incident.save();
    await incident.populate([
      { path: 'runbook' },
      { path: 'createdBy', select: 'name email' },
    ]);

    return res.status(201).json({ incident });
  } catch (err) {
    return next(err);
  }
}

export async function deleteIncident(req, res, next) {
  try {
    const deleted = await Incident.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    return res.json({ message: 'Incident deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
