const Joi = require('joi');
const mongoose = require('mongoose');

const STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

const baseFields = {
  company: Joi.string().trim().min(1).max(150).messages({
    'string.empty': 'Company is required',
    'any.required': 'Company is required'
  }),
  role: Joi.string().trim().min(1).max(150).messages({
    'string.empty': 'Role is required',
    'any.required': 'Role is required'
  }),
  location: Joi.string().trim().min(1).max(150).messages({
    'string.empty': 'Location is required',
    'any.required': 'Location is required'
  }),
  salary: Joi.number().min(0).messages({
    'number.base': 'Salary must be a valid number',
    'number.min': 'Salary cannot be negative',
    'any.required': 'Salary is required'
  }),
  applicationDate: Joi.date().messages({
    'date.base': 'Application date must be a valid date',
    'any.required': 'Application date is required'
  }),
  jobLink: Joi.string().trim().uri({ scheme: ['http', 'https'] }).messages({
    'string.uri': 'Job link must be a valid http(s) URL',
    'string.empty': 'Job link is required',
    'any.required': 'Job link is required'
  }),
  status: Joi.string().valid(...STATUSES).messages({
    'any.only': `Status must be one of: ${STATUSES.join(', ')}`
  }),
  notes: Joi.string().trim().allow('').max(2000).messages({
    'string.max': 'Notes cannot exceed 2000 characters'
  })
};

const createSchema = Joi.object({
  company: baseFields.company.required(),
  role: baseFields.role.required(),
  location: baseFields.location.required(),
  salary: baseFields.salary.required(),
  applicationDate: baseFields.applicationDate.required(),
  jobLink: baseFields.jobLink.required(),
  status: baseFields.status.default('Applied'),
  notes: baseFields.notes.default('')
});

const updateSchema = Joi.object(baseFields).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

const statusSchema = Joi.object({
  status: baseFields.status.required()
});

const validateWith = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: error.details.map((d) => d.message)
    });
  }

  req.body = value;
  next();
};

const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Invalid application ID' });
  }
  next();
};

module.exports = {
  validateBody: validateWith(createSchema),
  validateCreate: validateWith(createSchema),
  validateUpdate: validateWith(updateSchema),
  validateStatus: validateWith(statusSchema),
  validateObjectId
};
