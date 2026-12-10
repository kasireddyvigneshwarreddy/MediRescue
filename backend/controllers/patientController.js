import { ApiError } from '../utils/ApiError.js';
import {
  createPatientProfile,
  findPatientByUserId,
  listAllPatients,
  updatePatientByUserId,
} from '../models/patientModel.js';
import { findAppointmentsByPatientId, findAppointmentsByPatientIdPage } from '../models/appointmentModel.js';
import { getPatientProfileValidationError } from '../utils/validators.js';
import { parsePagination, buildPaginationMetadata } from '../utils/pagination.js';

export async function getPatientProfile(req, res, next) {
  try {
    let patient = await findPatientByUserId(req.user.id);
    if (!patient) {
      await createPatientProfile(req.user.id);
      patient = await findPatientByUserId(req.user.id);
    }

    res.status(200).json({ success: true, data: patient });
  } catch (err) {
    next(err);
  }
}

export async function updatePatientProfile(req, res, next) {
  try {
    const validationError = getPatientProfileValidationError(req.body);
    if (validationError) throw new ApiError(400, validationError);
    const existing = await findPatientByUserId(req.user.id);
    if (!existing) await createPatientProfile(req.user.id);

    const updated = await updatePatientByUserId(req.user.id, req.body);
    if (!updated) throw new ApiError(404, 'Patient profile not found.');

    res.status(200).json({
      success: true,
      message: 'Patient profile updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPatientDashboardStats(req, res, next) {
  try {
    let patient = await findPatientByUserId(req.user.id);
    if (!patient) {
      await createPatientProfile(req.user.id);
      patient = await findPatientByUserId(req.user.id);
    }

    const allAppointments = await findAppointmentsByPatientId(patient.id);
    const todayIso = new Date().toISOString().slice(0, 10);
    const stats = {
      total: allAppointments.length,
      upcoming: allAppointments.filter(
        (a) => ['pending', 'confirmed'].includes(a.status) && String(a.appointment_date).slice(0, 10) >= todayIso
      ).length,
      completed: allAppointments.filter((a) => a.status === 'completed').length,
      cancelled: allAppointments.filter((a) => a.status === 'cancelled').length,
    };

    const { status = '', dateFrom = '', dateTo = '' } = req.query;
    const pagination = parsePagination(req.query, { defaultPageSize: 20, maxPageSize: 100 });
    const result = await findAppointmentsByPatientIdPage(patient.id, {
      status: String(status).trim(),
      dateFrom: String(dateFrom).trim(),
      dateTo: String(dateTo).trim(),
      limit: pagination.limit,
      offset: pagination.offset,
    });

    res.status(200).json({
      success: true,
      data: {
        profile: patient,
        stats,
        appointments: result.rows,
        pagination: buildPaginationMetadata({
          page: pagination.page,
          pageSize: pagination.pageSize,
          totalItems: result.total,
        }),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listPatients(req, res, next) {
  try {
    const { search = '' } = req.query;
    const pagination = parsePagination(req.query, { defaultPageSize: 100, maxPageSize: 100 });
    const result = await listAllPatients({
      search: String(search).trim().slice(0, 120),
      limit: pagination.limit,
      offset: pagination.offset,
    });
    res.status(200).json({
      success: true,
      count: result.total,
      data: result.rows,
      pagination: buildPaginationMetadata({
        page: pagination.page,
        pageSize: pagination.pageSize,
        totalItems: result.total,
      }),
    });
  } catch (err) {
    next(err);
  }
}
