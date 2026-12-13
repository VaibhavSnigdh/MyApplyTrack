import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';
import { after, before, beforeEach, describe, it, mock } from 'node:test';
import { createApp } from '../src/app.js';
import Application from '../src/models/Application.js';

let app;

const dispatchRequest = (expressApp, { method = 'GET', url = '/', body = null, headers = {} }) =>
  new Promise((resolve, reject) => {
    const rawBody = body === null ? '' : typeof body === 'string' ? body : JSON.stringify(body);
    const req = Readable.from(rawBody ? [Buffer.from(rawBody)] : []);
    req.method = method;
    req.url = url;
    req.originalUrl = url;
    req.headers = {
      ...(rawBody ? { 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(rawBody)) } : {}),
      ...headers,
    };
    req.socket = { remoteAddress: '127.0.0.1' };
    req.connection = req.socket;

    const res = new EventEmitter();
    res.statusCode = 200;
    res.headers = {};
    res.locals = {};
    res.setHeader = (key, value) => {
      res.headers[key.toLowerCase()] = value;
    };
    res.getHeader = (key) => res.headers[key.toLowerCase()];
    res.removeHeader = (key) => {
      delete res.headers[key.toLowerCase()];
    };
    res.writeHead = (code, hdrs = {}) => {
      res.statusCode = code;
      for (const [k, v] of Object.entries(hdrs)) {
        res.setHeader(k, v);
      }
      return res;
    };

    const chunks = [];
    res.write = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      const text = Buffer.concat(chunks).toString('utf8');
      let parsed = text;
      try {
        parsed = text ? JSON.parse(text) : null;
      } catch {
        // leave raw text
      }
      resolve({ status: res.statusCode, headers: res.headers, body: parsed });
    };

    expressApp(req, res, (err) => {
      if (err) reject(err);
    });
  });

describe('ApplyTrack REST API', () => {
  before(() => {
    app = createApp();
  });

  after(() => {
    mock.restoreAll();
  });

  beforeEach(() => {
    mock.restoreAll();
  });

  it('GET /api/health returns 200 ok', async () => {
    const { status, body } = await dispatchRequest(app, { url: '/api/health' });
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
  });

  it('POST /api/applications creates a valid application (201)', async () => {
    const createdDoc = {
      _id: '507f1f77bcf86cd799439011',
      companyName: 'Stripe',
      jobTitle: 'Backend Engineer',
      location: 'Remote',
      jobType: 'Remote',
      jobUrl: 'https://stripe.com/jobs/1',
      appliedDate: '2026-12-10T00:00:00.000Z',
      status: 'Applied',
      notes: 'Referred by alumni',
    };

    const createMock = mock.method(Application, 'create', async (payload) => ({
      ...createdDoc,
      ...payload,
    }));

    const { status, body } = await dispatchRequest(app, {
      method: 'POST',
      url: '/api/applications',
      body: {
        companyName: '  Stripe  ',
        jobTitle: 'Backend Engineer',
        location: 'Remote',
        jobType: 'Remote',
        jobUrl: 'https://stripe.com/jobs/1',
        appliedDate: '2026-12-10',
        status: 'Applied',
        notes: 'Referred by alumni',
      },
    });

    assert.equal(status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.companyName, 'Stripe');
    assert.equal(createMock.mock.callCount(), 1);
  });

  it('POST /api/applications rejects missing companyName or invalid URL (400)', async () => {
    const missingRes = await dispatchRequest(app, {
      method: 'POST',
      url: '/api/applications',
      body: { jobTitle: 'Frontend Engineer' },
    });
    assert.equal(missingRes.status, 400);
    assert.equal(missingRes.body.success, false);

    const badUrlRes = await dispatchRequest(app, {
      method: 'POST',
      url: '/api/applications',
      body: {
        companyName: 'Acme',
        jobTitle: 'Frontend Engineer',
        jobUrl: 'ftp://invalid.example.com',
      },
    });
    assert.equal(badUrlRes.status, 400);
    assert.equal(badUrlRes.body.success, false);
  });

  it('GET /api/applications filters by search (safely escaping regex) and status', async () => {
    let capturedFilter = null;
    mock.method(Application, 'find', (filter) => {
      capturedFilter = filter;
      return {
        sort: async () => [
          {
            _id: '507f1f77bcf86cd799439012',
            companyName: 'C++ Systems',
            jobTitle: 'Systems Developer',
            status: 'Interview',
          },
        ],
      };
    });

    const { status, body } = await dispatchRequest(app, {
      url: '/api/applications?search=C%2B%2B&status=Interview',
    });

    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.count, 1);
    assert.equal(capturedFilter.status, 'Interview');
    assert.ok(Array.isArray(capturedFilter.$or));
  });

  it('GET /api/applications rejects invalid status filter (400)', async () => {
    const { status, body } = await dispatchRequest(app, {
      url: '/api/applications?status=Pending',
    });
    assert.equal(status, 400);
    assert.equal(body.success, false);
  });

  it('GET /api/applications/stats aggregates counts accurately', async () => {
    mock.method(Application, 'aggregate', async () => [
      { _id: 'Applied', count: 5 },
      { _id: 'Interview', count: 2 },
      { _id: 'Selected', count: 1 },
      { _id: 'Rejected', count: 3 },
    ]);

    const { status, body } = await dispatchRequest(app, {
      url: '/api/applications/stats',
    });
    assert.equal(status, 200);
    assert.deepEqual(body.data, {
      total: 11,
      applied: 5,
      interview: 2,
      selected: 1,
      rejected: 3,
    });
  });

  it('GET /api/applications/:id validates ObjectId (400) and handles missing record (404)', async () => {
    const badId = await dispatchRequest(app, {
      url: '/api/applications/not-an-id',
    });
    assert.equal(badId.status, 400);

    mock.method(Application, 'findById', async () => null);
    const notFound = await dispatchRequest(app, {
      url: '/api/applications/507f1f77bcf86cd799439099',
    });
    assert.equal(notFound.status, 404);
  });

  it('PUT /api/applications/:id updates record (200) and rejects empty payload (400)', async () => {
    const emptyRes = await dispatchRequest(app, {
      method: 'PUT',
      url: '/api/applications/507f1f77bcf86cd799439011',
      body: {},
    });
    assert.equal(emptyRes.status, 400);

    mock.method(Application, 'findByIdAndUpdate', async (_id, updates) => ({
      _id: '507f1f77bcf86cd799439011',
      companyName: 'Stripe',
      jobTitle: 'Backend Engineer',
      ...updates,
    }));

    const okRes = await dispatchRequest(app, {
      method: 'PUT',
      url: '/api/applications/507f1f77bcf86cd799439011',
      body: { status: 'Selected', notes: 'Offer received!' },
    });
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.data.status, 'Selected');
  });

  it('DELETE /api/applications/:id deletes record (200) and handles missing (404)', async () => {
    mock.method(Application, 'findByIdAndDelete', async () => ({
      _id: '507f1f77bcf86cd799439011',
    }));

    const okRes = await dispatchRequest(app, {
      method: 'DELETE',
      url: '/api/applications/507f1f77bcf86cd799439011',
    });
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.data.id, '507f1f77bcf86cd799439011');

    mock.method(Application, 'findByIdAndDelete', async () => null);
    const missingRes = await dispatchRequest(app, {
      method: 'DELETE',
      url: '/api/applications/507f1f77bcf86cd799439011',
    });
    assert.equal(missingRes.status, 404);
  });

  it('returns 404 for unknown routes', async () => {
    const { status, body } = await dispatchRequest(app, {
      url: '/api/unknown-endpoint',
    });
    assert.equal(status, 404);
    assert.equal(body.success, false);
  });

  it('Mongoose Application schema enforces required fields, enums, and defaults', () => {
    const validDoc = new Application({
      companyName: 'Vercel',
      jobTitle: 'Product Engineer',
    });
    assert.equal(validDoc.validateSync(), undefined);
    assert.equal(validDoc.status, 'Applied');
    assert.equal(validDoc.jobType, 'Full-time');
    assert.ok(validDoc.appliedDate instanceof Date);

    const invalidDoc = new Application({
      companyName: 'Vercel',
      jobTitle: 'Product Engineer',
      status: 'OfferPending',
    });
    const validationErr = invalidDoc.validateSync();
    assert.ok(validationErr);
    assert.ok(validationErr.errors.status);
  });
});
