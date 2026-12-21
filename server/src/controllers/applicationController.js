const Application = require('../models/Application');

const STATUSES = Application.STATUSES || ['Applied', 'Interview', 'Selected', 'Rejected'];

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/applications - list with optional search, status filter, sort & pagination
const getApplications = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 50, sort = 'newest' } = req.query;
    const filter = {};

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [
        { company: regex },
        { role: regex },
        { location: regex },
        { jobLink: regex }
      ];
    }

    if (status && STATUSES.includes(status)) {
      filter.status = status;
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      date_desc: { applicationDate: -1 },
      date_asc: { applicationDate: 1 },
      salary_desc: { salary: -1 },
      salary_asc: { salary: 1 },
      company_asc: { company: 1 }
    };

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [apps, total] = await Promise.all([
      Application.find(filter)
        .sort(sortOptions[sort] || sortOptions.newest)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Application.countDocuments(filter)
    ]);

    res.json({
      data: apps,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 0
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/stats/summary - aggregated stats & analytics
const getStatsSummary = async (req, res, next) => {
  try {
    const [statusStats, salaryStats, monthlyStats, total] = await Promise.all([
      Application.aggregate([
        {
          $group: {
            _id: '$status',
            total: { $sum: 1 }
          }
        }
      ]),
      Application.aggregate([
        {
          $group: {
            _id: null,
            avgSalary: { $avg: '$salary' },
            maxSalary: { $max: '$salary' },
            minSalary: { $min: '$salary' }
          }
        }
      ]),
      Application.aggregate([
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m', date: '$applicationDate' }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 12 }
      ]),
      Application.countDocuments({})
    ]);

    const byStatus = {};
    for (const s of STATUSES) {
      byStatus[s] = 0;
    }
    for (const s of statusStats) {
      if (s._id in byStatus) {
        byStatus[s._id] = s.total;
      }
    }

    const responded = byStatus.Interview + byStatus.Selected + byStatus.Rejected;
    const responseRate = total > 0 ? Math.round((responded / total) * 100) : 0;
    const interviewRate =
      total > 0 ? Math.round(((byStatus.Interview + byStatus.Selected) / total) * 100) : 0;
    const offerRate = total > 0 ? Math.round((byStatus.Selected / total) * 100) : 0;

    const salarySummary = salaryStats[0] || { avgSalary: 0, maxSalary: 0, minSalary: 0 };
    const monthlyTrend = (monthlyStats || []).slice(-6).map((item) => ({
      month: item._id,
      count: item.count
    }));

    res.json({
      total,
      byStatus,
      responseRate,
      interviewRate,
      offerRate,
      salary: {
        average: Math.round(salarySummary.avgSalary || 0),
        max: salarySummary.maxSalary || 0,
        min: salarySummary.minSalary || 0
      },
      monthlyTrend
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/:id
const getApplicationById = async (req, res, next) => {
  try {
    const app = await Application.findById(req.params.id).lean();
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    next(err);
  }
};

// POST /api/applications
const createApplication = async (req, res, next) => {
  try {
    const app = await Application.create(req.body);
    res.status(201).json(app);
  } catch (err) {
    next(err);
  }
};

// PUT /api/applications/:id
const updateApplication = async (req, res, next) => {
  try {
    const app = await Application.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/applications/:id/status
const updateApplicationStatus = async (req, res, next) => {
  try {
    const app = await Application.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/applications/:id
const deleteApplication = async (req, res, next) => {
  try {
    const app = await Application.findByIdAndDelete(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json({ message: 'Application deleted', id: req.params.id });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getApplications,
  createApplication,
  getApplicationById,
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
  getStatsSummary
};
