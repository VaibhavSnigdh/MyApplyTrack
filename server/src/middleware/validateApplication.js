import mongoose from 'mongoose';
import { APPLICATION_STATUSES, JOB_TYPES } from '../models/Application.js';
import { AppError } from '../utils/AppError.js';

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const validateObjectId = (req, _res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid application ID format', 400));
  }
  return next();
};

const validatePayload = (isPartial) => (req, _res, next) => {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(new AppError('Request body must be a JSON object', 400));
  }

  const errors = [];

  if (!isPartial || 'companyName' in body) {
    if (typeof body.companyName !== 'string' || body.companyName.trim().length === 0) {
      errors.push({ field: 'companyName', message: 'Company name is required' });
    } else if (body.companyName.trim().length > 120) {
      errors.push({ field: 'companyName', message: 'Company name cannot exceed 120 characters' });
    }
  }

  if (!isPartial || 'jobTitle' in body) {
    if (typeof body.jobTitle !== 'string' || body.jobTitle.trim().length === 0) {
      errors.push({ field: 'jobTitle', message: 'Job title is required' });
    } else if (body.jobTitle.trim().length > 120) {
      errors.push({ field: 'jobTitle', message: 'Job title cannot exceed 120 characters' });
    }
  }

  if ('location' in body && body.location !== undefined && body.location !== null) {
    if (typeof body.location !== 'string') {
      errors.push({ field: 'location', message: 'Location must be a string' });
    } else if (body.location.trim().length > 120) {
      errors.push({ field: 'location', message: 'Location cannot exceed 120 characters' });
    }
  }

  if ('jobType' in body && body.jobType !== undefined && body.jobType !== '') {
    if (!JOB_TYPES.includes(body.jobType)) {
      errors.push({
        field: 'jobType',
        message: `Job type must be one of: ${JOB_TYPES.join(', ')}`,
      });
    }
  }

  if ('jobUrl' in body && body.jobUrl !== undefined && body.jobUrl !== null) {
    if (typeof body.jobUrl !== 'string') {
      errors.push({ field: 'jobUrl', message: 'Job URL must be a string' });
    } else {
      const trimmedUrl = body.jobUrl.trim();
      if (trimmedUrl.length > 500) {
        errors.push({ field: 'jobUrl', message: 'Job URL cannot exceed 500 characters' });
      } else if (trimmedUrl.length > 0 && !isValidHttpUrl(trimmedUrl)) {
        errors.push({
          field: 'jobUrl',
          message: 'Job URL must start with http:// or https://',
        });
      }
    }
  }

  if ('appliedDate' in body && body.appliedDate !== undefined && body.appliedDate !== '') {
    const parsedDate = new Date(body.appliedDate);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.push({ field: 'appliedDate', message: 'Applied date must be a valid date' });
    }
  }

  if ('status' in body && body.status !== undefined && body.status !== '') {
    if (!APPLICATION_STATUSES.includes(body.status)) {
      errors.push({
        field: 'status',
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
      });
    }
  }

  if ('notes' in body && body.notes !== undefined && body.notes !== null) {
    if (typeof body.notes !== 'string') {
      errors.push({ field: 'notes', message: 'Notes must be a string' });
    } else if (body.notes.trim().length > 2000) {
      errors.push({ field: 'notes', message: 'Notes cannot exceed 2000 characters' });
    }
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0].message, 400, errors));
  }

  return next();
};

export const validateCreateApplication = validatePayload(false);
export const validateUpdateApplication = validatePayload(true);
