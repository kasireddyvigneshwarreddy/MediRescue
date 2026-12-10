import { ApiError } from '../utils/ApiError.js';
import { createAppointmentCalendarEvent } from '../utils/appointmentCalendar.js';
import { parsePagination, buildPaginationMetadata } from '../utils/pagination.js';
import { validateAppointmentStatusNotes } from '../utils/appointmentNotes.js';
import { validateAppointmentListFilters } from '../utils/appointmentFilters.js';
import { buildSlotsFromWindows } from '../utils/slotGenerator.js';
import {
  isFutureOrTodayDate,
  isValidEmail,
  isValidPhone,
  isValidTimeSlot,
  parsePositiveInt,
} from '../utils/validators.js';
import { findDoctorById, findDoctorByUserId, getDoctorAvailabilityWindows } from '../models/doctorModel.js';
import { findHospitalById } from '../models/hospitalModel.js';
import { createPatientProfile, findPatientByUserId } from '../models/patientModel.js';
import {
  createAppointment as createAppointmentRecord,
  findAllAppointments,
  findAllAppointmentsPage,
  findAppointmentById,
  findAppointmentsByDoctorId,
  findAppointmentsByPatientId,
  getBookedSlotsForDoctorDate,
  updateAppointmentStatus as updateAppointmentStatusRecord,
} from '../models/appointmentModel.js';

import { canTransitionAppointmentStatus } from '../utils/appointmentStatus.js';
import { isActiveAppointmentSlotConflict } from '../utils/appointmentConflict.js';

const ALLOWED_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

export async function createAppointment(req, res, next) {
  try {
    const {
      hospitalId,
      doctorId,
      appointmentDate,
      timeSlot,
      patientName,
      patientPhone,
      patientEmail,
      reason,
    } = req.body;

    const parsedHospitalId = parsePositiveInt(hospitalId);
    const parsedDoctorId = parsePositiveInt(doctorId);

    if (!parsedHospitalId || !parsedDoctorId) {
      throw new ApiError(400, 'Please select a valid hospital and doctor.');
    }
    if (!isFutureOrTodayDate(appointmentDate)) {
      throw new ApiError(400, 'Appointment date must be today or a future date (YYYY-MM-DD).');
    }
    if (!timeSlot || !/^\d{2}:\d{2}$/.test(String(timeSlot).trim())) {
      throw new ApiError(400, 'Please select a valid appointment time slot.');
    }
    if (!patientName || String(patientName).trim().length < 2) {
      throw new ApiError(400, 'Patient name is required.');
    }
    if (!isValidPhone(patientPhone)) {
      throw new ApiError(400, 'Please enter a valid patient phone number.');
    }
    if (patientEmail && !isValidEmail(patientEmail)) {
      throw new ApiError(400, 'Please enter a valid patient email address.');
    }
    if (!reason || String(reason).trim().length < 5) {
      throw new ApiError(400, 'Please briefly describe the reason for your visit.');
    }

    const hospital = await findHospitalById(parsedHospitalId);
    if (!hospital) {
      throw new ApiError(404, 'Selected hospital was not found.');
    }

    const doctor = await findDoctorById(parsedDoctorId);
    if (!doctor) {
      throw new ApiError(404, 'Selected doctor was not found.');
    }
    if (Number(doctor.hospital_id) !== parsedHospitalId) {
      throw new ApiError(400, 'Selected doctor does not practice at the chosen hospital.');
    }
    if (!doctor.is_available) {
      throw new ApiError(400, 'This doctor is currently unavailable for new bookings.');
    }

    const dayOfWeek = new Date(`${appointmentDate}T00:00:00Z`).getUTCDay();
    const windows = await getDoctorAvailabilityWindows(parsedDoctorId, dayOfWeek);
    const bookedSlots = await getBookedSlotsForDoctorDate(parsedDoctorId, appointmentDate);
    const slots = buildSlotsFromWindows(windows, bookedSlots);
    const targetSlot = slots.find((s) => s.time === timeSlot.trim());

    if (!targetSlot) {
      throw new ApiError(400, 'The selected time slot is outside the doctor’s schedule for that day.');
    }
    if (!targetSlot.available) {
      throw new ApiError(409, 'This doctor and time slot is already booked. Please choose another slot.');
    }

    let patient = await findPatientByUserId(req.user.id);
    if (!patient) {
      await createPatientProfile(req.user.id);
      patient = await findPatientByUserId(req.user.id);
    }

    const appointment = await createAppointmentRecord({
      patientId: patient.id,
      doctorId: parsedDoctorId,
      hospitalId: parsedHospitalId,
      appointmentDate,
      timeSlot: timeSlot.trim(),
      patientName: String(patientName).trim(),
      patientPhone: String(patientPhone).trim(),
      patientEmail: patientEmail ? String(patientEmail).trim() : req.user.email,
      reason: String(reason).trim(),
      status: 'confirmed',
    });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      data: appointment,
    });
  } catch (err) {
    if (isActiveAppointmentSlotConflict(err)) {
      return next(new ApiError(409, 'This doctor and time slot was just booked. Please choose another slot.'));
    }
    next(err);
  }
}

export async function getMyAppointments(req, res, next) {
  try {
    if (req.user.role === 'doctor') {
      const doctor = await findDoctorByUserId(req.user.id);
      if (!doctor) {
        return res.status(200).json({ success: true, count: 0, data: [] });
      }
      const appointments = await findAppointmentsByDoctorId(doctor.id);
      return res.status(200).json({ success: true, count: appointments.length, data: appointments });
    }

    let patient = await findPatientByUserId(req.user.id);
    if (!patient) {
      await createPatientProfile(req.user.id);
      patient = await findPatientByUserId(req.user.id);
    }

    const appointments = await findAppointmentsByPatientId(patient.id);
    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAppointmentById(req, res, next) {
  try {
    const appointmentId = parsePositiveInt(req.params.id);
    if (!appointmentId) {
      throw new ApiError(400, 'Invalid appointment ID.');
    }

    const appointment = await findAppointmentById(appointmentId);
    if (!appointment) {
      throw new ApiError(404, 'Appointment not found.');
    }

    const isOwner = appointment.patient_user_id === req.user.id;
    const isDoctor = appointment.doctor_user_id === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isDoctor && !isAdmin) {
      throw new ApiError(403, 'You do not have permission to view this appointment.');
    }

    res.status(200).json({
      success: true,
      data: appointment,
    });
  } catch (err) {
    next(err);
  }
}

export async function cancelAppointment(req, res, next) {
  try {
    const appointmentId = parsePositiveInt(req.params.id);
    if (!appointmentId) {
      throw new ApiError(400, 'Invalid appointment ID.');
    }

    const appointment = await findAppointmentById(appointmentId);
    if (!appointment) {
      throw new ApiError(404, 'Appointment not found.');
    }

    const isOwner = appointment.patient_user_id === req.user.id;
    const isDoctor = appointment.doctor_user_id === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isDoctor && !isAdmin) {
      throw new ApiError(403, 'You are not authorized to cancel this appointment.');
    }

    if (appointment.status === 'completed') {
      throw new ApiError(400, 'Completed appointments cannot be cancelled.');
    }
    if (appointment.status === 'cancelled') {
      throw new ApiError(400, 'Appointment is already cancelled.');
    }

    const notes = req.body?.notes ?? 'Cancelled by user';
    const notesError = validateAppointmentStatusNotes(notes);
    if (notesError) throw new ApiError(400, notesError);
    const updated = await updateAppointmentStatusRecord(appointmentId, 'cancelled', notes.trim());

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAppointmentStatus(req, res, next) {
  try {
    const appointmentId = parsePositiveInt(req.params.id);
    if (!appointmentId) {
      throw new ApiError(400, 'Invalid appointment ID.');
    }

    const { status, notes = null } = req.body;
    if (!ALLOWED_STATUSES.includes(status)) {
      throw new ApiError(400, `Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
    }
    const notesError = validateAppointmentStatusNotes(notes);
    if (notesError) throw new ApiError(400, notesError);

    const existing = await findAppointmentById(appointmentId);
    if (!existing) {
      throw new ApiError(404, 'Appointment not found.');
    }

    if (!canTransitionAppointmentStatus(existing.status, status)) {
      throw new ApiError(409, `Appointment cannot transition from ${existing.status} to ${status}.`);
    }

    if (req.user.role === 'doctor' && existing.doctor_user_id !== req.user.id) {
      throw new ApiError(403, 'You can only update appointments assigned to you.');
    }

    const updated = await updateAppointmentStatusRecord(appointmentId, status, notes);
    res.status(200).json({
      success: true,
      message: 'Appointment status updated.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function listAllAppointments(req, res, next) {
  try {
    const { status = '', search = '', dateFrom = '', dateTo = '' } = req.query;
    const normalizedStatus = String(status).trim();
    const from = String(dateFrom).trim();
    const to = String(dateTo).trim();
    const validationError = validateAppointmentListFilters({ status: normalizedStatus, dateFrom: from, dateTo: to });
    if (validationError) throw new ApiError(400, validationError);
    const pagination = parsePagination(req.query, { defaultPageSize: 100, maxPageSize: 100 });
    const result = await findAllAppointmentsPage({
      status: normalizedStatus,
      search: String(search).trim().slice(0, 120),
      dateFrom: from,
      dateTo: to,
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

export async function downloadAppointmentCalendar(req, res, next) {
  try {
    const appointmentId = parsePositiveInt(req.params.id);
    if (!appointmentId) throw new ApiError(400, 'Invalid appointment ID.');

    const appointment = await findAppointmentById(appointmentId);
    if (!appointment) throw new ApiError(404, 'Appointment not found.');

    const isOwner = appointment.patient_user_id === req.user.id;
    const isDoctor = appointment.doctor_user_id === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isDoctor && !isAdmin) {
      throw new ApiError(403, 'You do not have permission to export this appointment.');
    }

    const calendar = createAppointmentCalendarEvent(appointment);
    res
      .status(200)
      .type('text/calendar')
      .set('Content-Disposition', `attachment; filename="medirescue-appointment-${appointmentId}.ics"`)
      .send(calendar);
  } catch (err) {
    next(err);
  }
}
