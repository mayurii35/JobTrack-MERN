const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

process.env.NODE_ENV = 'test';

const Application = require('../src/models/Application');
const app = require('../src/server');

const validPayload = {
  company: 'Acme Corp',
  role: 'Full Stack Developer',
  location: 'Remote',
  salary: 120000,
  applicationDate: '2026-12-01',
  jobLink: 'https://acme.example.com/jobs/123',
  status: 'Applied',
  notes: 'Referred by teammate'
};

const sampleId = '507f1f77bcf86cd799439011';

describe('JobTrack API', () => {
  const originals = {};

  beforeEach(() => {
    originals.find = Application.find;
    originals.countDocuments = Application.countDocuments;
    originals.aggregate = Application.aggregate;
    originals.findById = Application.findById;
    originals.create = Application.create;
    originals.findByIdAndUpdate = Application.findByIdAndUpdate;
    originals.findByIdAndDelete = Application.findByIdAndDelete;
  });

  afterEach(() => {
    Object.assign(Application, originals);
  });

  it('GET / returns API overview metadata', async () => {
    const res = await request(app).get('/');
    assert.equal(res.status, 200);
    assert.equal(res.body.name, 'JobTrack-MERN API');
    assert.ok(res.body.endpoints.stats);
  });

  it('GET /api/health returns ok status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('GET /api/unknown returns 404', async () => {
    const res = await request(app).get('/api/unknown');
    assert.equal(res.status, 404);
    assert.match(res.body.message, /not found/i);
  });

  it('GET /api/applications returns paginated list and handles special regex chars', async () => {
    let capturedFilter;
    Application.find = (filter) => {
      capturedFilter = filter;
      return {
        sort() { return this; },
        skip() { return this; },
        limit() { return this; },
        lean: async () => [{ _id: sampleId, ...validPayload }]
      };
    };
    Application.countDocuments = async () => 1;

    const res = await request(app).get('/api/applications?search=C%2B%2B&status=Applied&page=1&limit=10');
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 1);
    assert.equal(res.body.totalPages, 1);
    assert.equal(res.body.data.length, 1);
    assert.equal(capturedFilter.status, 'Applied');
    assert.equal(capturedFilter.$or[0].company.test('C++ Engineer'), true);
  });

  it('GET /api/applications/stats/summary returns status counts, salary stats, and monthly trend', async () => {
    let callCount = 0;
    Application.aggregate = async () => {
      callCount += 1;
      if (callCount === 1) {
        return [
          { _id: 'Applied', total: 2 },
          { _id: 'Interview', total: 1 },
          { _id: 'Selected', total: 1 }
        ];
      }
      if (callCount === 2) {
        return [{ _id: null, avgSalary: 75500.4, maxSalary: 95000, minSalary: 60000 }];
      }
      return [
        { _id: '2026-10', count: 1 },
        { _id: '2026-11', count: 2 },
        { _id: '2026-12', count: 1 }
      ];
    };
    Application.countDocuments = async () => 4;

    const res = await request(app).get('/api/applications/stats/summary');
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 4);
    assert.deepEqual(res.body.byStatus, {
      Applied: 2,
      Interview: 1,
      Selected: 1,
      Rejected: 0
    });
    assert.equal(res.body.responseRate, 50);
    assert.equal(res.body.interviewRate, 50);
    assert.equal(res.body.offerRate, 25);
    assert.deepEqual(res.body.salary, { average: 75500, max: 95000, min: 60000 });
    assert.equal(res.body.monthlyTrend.length, 3);
    assert.deepEqual(res.body.monthlyTrend[1], { month: '2026-11', count: 2 });
  });

  it('GET /api/applications/:id rejects invalid ObjectId with 400', async () => {
    const res = await request(app).get('/api/applications/not-an-id');
    assert.equal(res.status, 400);
    assert.equal(res.body.message, 'Invalid application ID');
  });

  it('GET /api/applications/:id returns 404 when not found', async () => {
    Application.findById = () => ({ lean: async () => null });
    const res = await request(app).get(`/api/applications/${sampleId}`);
    assert.equal(res.status, 404);
  });

  it('POST /api/applications validates required fields and jobLink URL', async () => {
    const res = await request(app).post('/api/applications').send({
      company: '',
      salary: -50,
      jobLink: 'not-a-url'
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.message, 'Validation failed');
    assert.ok(res.body.errors.length >= 3);
  });

  it('POST /api/applications creates a valid application', async () => {
    Application.create = async (data) => ({ _id: sampleId, ...data });
    const res = await request(app).post('/api/applications').send(validPayload);
    assert.equal(res.status, 201);
    assert.equal(res.body.company, 'Acme Corp');
    assert.equal(res.body._id, sampleId);
  });

  it('PUT /api/applications/:id supports partial updates and rejects empty body', async () => {
    const emptyRes = await request(app).put(`/api/applications/${sampleId}`).send({});
    assert.equal(emptyRes.status, 400);

    Application.findByIdAndUpdate = async (id, update) => ({ _id: id, ...validPayload, ...update });
    const res = await request(app).put(`/api/applications/${sampleId}`).send({ salary: 135000 });
    assert.equal(res.status, 200);
    assert.equal(res.body.salary, 135000);
  });

  it('PATCH /api/applications/:id/status validates and updates status', async () => {
    const badRes = await request(app)
      .patch(`/api/applications/${sampleId}/status`)
      .send({ status: 'Unknown' });
    assert.equal(badRes.status, 400);

    Application.findByIdAndUpdate = async (id, update) => ({ _id: id, ...validPayload, ...update });
    const okRes = await request(app)
      .patch(`/api/applications/${sampleId}/status`)
      .send({ status: 'Interview' });
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.status, 'Interview');
  });

  it('DELETE /api/applications/:id deletes an application', async () => {
    Application.findByIdAndDelete = async (id) => ({ _id: id });
    const res = await request(app).delete(`/api/applications/${sampleId}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.id, sampleId);
  });

  it('handles malformed JSON with 400', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .send('{bad-json');
    assert.equal(res.status, 400);
    assert.equal(res.body.message, 'Invalid JSON payload');
  });
});
