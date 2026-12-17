import { Runbook } from '../models/Runbook.js';
import { Incident } from '../models/Incident.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listRunbooks(req, res, next) {
  try {
    const { service, tag, search } = req.query;
    const filter = {};

    if (service) filter.service = new RegExp(escapeRegex(service), 'i');
    if (tag) filter.tags = { $in: [new RegExp(escapeRegex(tag), 'i')] };
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: regex }, { summary: regex }, { service: regex }, { tags: regex }];
    }

    const runbooks = await Runbook.find(filter)
      .populate('createdBy', 'name email')
      .sort({ updatedAt: -1 });

    return res.json({ runbooks });
  } catch (err) {
    return next(err);
  }
}

export async function getRunbookById(req, res, next) {
  try {
    const runbook = await Runbook.findById(req.params.id).populate('createdBy', 'name email');
    if (!runbook) {
      return res.status(404).json({ error: 'Runbook not found' });
    }
    return res.json({ runbook });
  } catch (err) {
    return next(err);
  }
}

export async function createRunbook(req, res, next) {
  try {
    const runbook = await Runbook.create({
      ...req.body,
      createdBy: req.user._id,
    });
    await runbook.populate('createdBy', 'name email');
    return res.status(201).json({ runbook });
  } catch (err) {
    return next(err);
  }
}

export async function updateRunbook(req, res, next) {
  try {
    const runbook = await Runbook.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('createdBy', 'name email');

    if (!runbook) {
      return res.status(404).json({ error: 'Runbook not found' });
    }
    return res.json({ runbook });
  } catch (err) {
    return next(err);
  }
}

export async function deleteRunbook(req, res, next) {
  try {
    const deleted = await Runbook.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Runbook not found' });
    }

    // Detach deleted runbook from any linked incidents
    await Incident.updateMany({ runbook: deleted._id }, { $set: { runbook: null } });

    return res.json({ message: 'Runbook deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
