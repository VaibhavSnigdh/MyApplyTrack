import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import { AppError } from '../utils/AppError.js';

const ALLOWED_FIELDS = [
  'companyName',
  'jobTitle',
  'location',
  'jobType',
  'jobUrl',
  'appliedDate',
  'status',
  'notes',
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pickApplicationFields = (body) => {
  const payload = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      payload[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
    }
  }
  if (payload.appliedDate === '') {
    delete payload.appliedDate;
  }
  if (payload.jobType === '') {
    delete payload.jobType;
  }
  if (payload.status === '') {
    delete payload.status;
  }
  return payload;
};

const buildStatsFromAggregation = (rows) => {
  const counts = {
    total: 0,
    applied: 0,
    interview: 0,
    selected: 0,
    rejected: 0,
  };

  for (const row of rows) {
    const key = typeof row._id === 'string' ? row._id.toLowerCase() : '';
    if (key in counts) {
      counts[key] = row.count;
    }
    counts.total += row.count;
  }

  return counts;
};

export const getApplications = async (req, res, next) => {
  try {
    const { search = '', status = '' } = req.query;
    const filter = {};

    const trimmedSearch = typeof search === 'string' ? search.trim() : '';
    if (trimmedSearch) {
      const safeRegex = new RegExp(escapeRegex(trimmedSearch), 'i');
      filter.$or = [{ companyName: safeRegex }, { jobTitle: safeRegex }];
    }

    const trimmedStatus = typeof status === 'string' ? status.trim() : '';
    if (trimmedStatus && trimmedStatus !== 'All') {
      if (!APPLICATION_STATUSES.includes(trimmedStatus)) {
        return next(
          new AppError(
            `Invalid status filter. Allowed values: All, ${APPLICATION_STATUSES.join(', ')}`,
            400
          )
        );
      }
      filter.status = trimmedStatus;
    }

    const applications = await Application.find(filter).sort({
      appliedDate: -1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (err) {
    next(err);
  }
};

export const getApplicationStats = async (_req, res, next) => {
  try {
    const rows = await Application.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: buildStatsFromAggregation(rows),
    });
  } catch (err) {
    next(err);
  }
};

export const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return next(new AppError('Job application not found', 404));
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (err) {
    next(err);
  }
};

export const createApplication = async (req, res, next) => {
  try {
    const payload = pickApplicationFields(req.body);
    const application = await Application.create(payload);

    res.status(201).json({
      success: true,
      message: 'Application created successfully',
      data: application,
    });
  } catch (err) {
    next(err);
  }
};

export const updateApplication = async (req, res, next) => {
  try {
    const updates = pickApplicationFields(req.body);

    if (Object.keys(updates).length === 0) {
      return next(new AppError('No valid fields provided for update', 400));
    }

    const application = await Application.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!application) {
      return next(new AppError('Job application not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Application updated successfully',
      data: application,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);

    if (!application) {
      return next(new AppError('Job application not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully',
      data: { id: application._id },
    });
  } catch (err) {
    next(err);
  }
};
