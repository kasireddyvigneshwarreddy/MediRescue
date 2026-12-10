import { query } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination, buildPaginationMetadata } from '../utils/pagination.js';
import { parsePositiveInt } from '../utils/validators.js';
import { validateContactMessageFilters } from '../utils/contactFilters.js';
import { listAllUsers, setUserActiveStatus } from '../models/userModel.js';
import { listContactMessages as listContactRecords, updateContactMessageStatus } from '../models/contactModel.js';

export async function getAdminStats(_req, res, next) {
  try {
    const countsResult = await query(`
      SELECT
        (SELECT COUNT(*)::INTEGER FROM patients) AS total_patients,
        (SELECT COUNT(*)::INTEGER FROM doctors) AS total_doctors,
        (SELECT COUNT(*)::INTEGER FROM hospitals WHERE is_active = TRUE) AS total_hospitals,
        (SELECT COUNT(*)::INTEGER FROM appointments) AS total_appointments,
        (SELECT COUNT(*)::INTEGER FROM appointments WHERE status = 'confirmed') AS confirmed_appointments,
        (SELECT COUNT(*)::INTEGER FROM appointments WHERE status = 'completed') AS completed_appointments,
        (SELECT COUNT(*)::INTEGER FROM appointments WHERE status = 'cancelled') AS cancelled_appointments
    `);

    const recentAppointmentsResult = await query(`
      SELECT a.id, a.patient_name, a.appointment_date, a.time_slot, a.status,
             d.full_name AS doctor_name, h.name AS hospital_name
      FROM appointments a
      JOIN doctors d ON d.id = a.doctor_id
      JOIN hospitals h ON h.id = a.hospital_id
      ORDER BY a.created_at DESC
      LIMIT 6
    `);

    res.status(200).json({
      success: true,
      data: {
        summary: countsResult.rows[0],
        recentAppointments: recentAppointmentsResult.rows,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(req, res, next) {
  try {
    const { search = '', role = '' } = req.query;
    const pagination = parsePagination(req.query, { defaultPageSize: 100, maxPageSize: 100 });
    const result = await listAllUsers({
      search: String(search).trim().slice(0, 120),
      role: String(role).trim(),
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

export async function toggleUserStatus(req, res, next) {
  try {
    const userId = parsePositiveInt(req.params.id);
    if (!userId) {
      throw new ApiError(400, 'Invalid user ID.');
    }
    if (userId === req.user.id) {
      throw new ApiError(400, 'Administrators cannot deactivate their own active session.');
    }

    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      throw new ApiError(400, 'isActive boolean field is required.');
    }

    const updated = await setUserActiveStatus(userId, isActive);
    if (!updated) {
      throw new ApiError(404, 'User not found.');
    }

    res.status(200).json({
      success: true,
      message: `User account ${isActive ? 'activated' : 'deactivated'}.`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function listContactMessages(req, res, next) {
  try {
    const { search = '', status = '', dateFrom = '', dateTo = '' } = req.query;
    const filterError = validateContactMessageFilters({ dateFrom: String(dateFrom), dateTo: String(dateTo) });
    if (filterError) throw new ApiError(400, filterError);
    const pagination = parsePagination(req.query, { defaultPageSize: 100, maxPageSize: 100 });
    const result = await listContactRecords({
      search: String(search).trim().slice(0, 120),
      status: String(status).trim(),
      dateFrom: String(dateFrom),
      dateTo: String(dateTo),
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

const CONTACT_STATUSES = new Set(['new', 'reviewed', 'resolved']);

export async function changeContactMessageStatus(req, res, next) {
  try {
    const messageId = parsePositiveInt(req.params.id);
    if (!messageId) throw new ApiError(400, 'Invalid contact message ID.');
    const { status } = req.body;
    if (!CONTACT_STATUSES.has(status)) {
      throw new ApiError(400, 'Status must be new, reviewed, or resolved.');
    }
    const updated = await updateContactMessageStatus(messageId, status);
    if (!updated) throw new ApiError(404, 'Contact message not found.');
    res.status(200).json({
      success: true,
      message: 'Contact message status updated.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}
