// backend/src/validation/staffSchemas.js
import Joi from 'joi';
import { ROLES } from '../constants/roles.js';
import { passwordComplex } from './passwordRules.js';

const STAFF_ROLES = [
  ROLES.ADMIN, ROLES.DOCTOR, ROLES.NURSE,
  ROLES.RECEPTIONIST, ROLES.PHARMACIST, ROLES.LAB_TECHNICIAN,
].filter(Boolean);

const phone10 = Joi.string().pattern(/^\d{10}$/);

// ─────────────────────────────────────────────────────────────────────────────
// Re-usable blocks
// NOTE: no department here; employeeId is auto and never part of payload.
// ─────────────────────────────────────────────────────────────────────────────
const emergencyContact = Joi.object({
  name: Joi.string().min(2).required(),
  relationship: Joi.string().min(2).required(),
  phone: phone10.required(),
});

const staffCommon = Joi.object({
  shift: Joi.string().valid('Morning', 'Evening', 'Night').required(),
  address: Joi.string().allow('', null),
  emergencyContact: emergencyContact.required(),
  joinDate: Joi.date().iso().required(),
}).required();

const doctorBlock = Joi.object({
  specialization: Joi.string().min(2).required(),
  licenseNo: Joi.string().min(2).required(),
  consultationRoom: Joi.string().min(1).required(),
  maxDailyAppointments: Joi.number().integer().min(0).required(),
}).required();

const nurseBlock = Joi.object({
  // Only certifications for nurses (no supervisorDoctors)
  certifications: Joi.array().items(Joi.string().min(2)).max(20).default([]),
}).required();

// ─────────────────────────────────────────────────────────────────────────────
// CREATE (admin)
// ─────────────────────────────────────────────────────────────────────────────
const baseFields = {
  title: Joi.string().valid('Mr', 'Mrs', 'Miss').required(),
  fullName: Joi.string().min(2).max(80).required(),
  email: Joi.string().email().required(),
  phone: phone10.required(),
  password: passwordComplex.required(),
  status: Joi.string().valid('active', 'suspended').default('active'),
  role: Joi.string().valid(...STAFF_ROLES).required(),
};

export const baseStaffSchema = Joi.object({
  ...baseFields,
  staff: Joi.object({ common: staffCommon }).required(),
});

export const doctorStaffSchema = Joi.object({
  ...baseFields,
  role: Joi.string().valid(ROLES.DOCTOR).required(),
  staff: Joi.object({ common: staffCommon, doctor: doctorBlock }).required(),
});

export const nurseStaffSchema = Joi.object({
  ...baseFields,
  role: Joi.string().valid(ROLES.NURSE).required(),
  staff: Joi.object({ common: staffCommon, nurse: nurseBlock }).required(),
});

export const schemaByRole = {
  [ROLES.DOCTOR]: doctorStaffSchema,
  [ROLES.NURSE]: nurseStaffSchema,
  [ROLES.ADMIN]: baseStaffSchema,
  [ROLES.RECEPTIONIST]: baseStaffSchema,
  [ROLES.PHARMACIST]: baseStaffSchema,
  [ROLES.LAB_TECHNICIAN]: baseStaffSchema,
};

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE (partial)
// ─────────────────────────────────────────────────────────────────────────────
const staffCommonUpdate = staffCommon.fork(
  ['shift', 'address', 'emergencyContact', 'joinDate'],
  (s) => s.optional()
);

const doctorBlockUpdate = doctorBlock.fork(
  ['specialization', 'licenseNo', 'consultationRoom', 'maxDailyAppointments'],
  (s) => s.optional()
);

const nurseBlockUpdate = nurseBlock.fork(
  ['certifications'],
  (s) => s.optional()
);

export const baseStaffUpdateSchema = Joi.object({
  title: Joi.string().valid('Mr', 'Mrs', 'Miss'),
  fullName: Joi.string().min(2).max(80),
  email: Joi.string().email(),
  phone: phone10,
  status: Joi.string().valid('active', 'suspended', 'deleted'),
  staff: Joi.object({ common: staffCommonUpdate }).optional(),
}).min(1);

export const doctorStaffUpdateSchema = baseStaffUpdateSchema.keys({
  staff: Joi.object({
    common: staffCommonUpdate.optional(),
    doctor: doctorBlockUpdate.optional(),
  }).optional(),
});

export const nurseStaffUpdateSchema = baseStaffUpdateSchema.keys({
  staff: Joi.object({
    common: staffCommonUpdate.optional(),
    nurse: nurseBlockUpdate.optional(),
  }).optional(),
});

export const updateSchemaByRole = {
  [ROLES.DOCTOR]: doctorStaffUpdateSchema,
  [ROLES.NURSE]: nurseStaffUpdateSchema,
  [ROLES.ADMIN]: baseStaffUpdateSchema,
  [ROLES.RECEPTIONIST]: baseStaffUpdateSchema,
  [ROLES.PHARMACIST]: baseStaffUpdateSchema,
  [ROLES.LAB_TECHNICIAN]: baseStaffUpdateSchema,
};
