import { ApiError } from '../utils/ApiError.js';
import { parsePagination, buildPaginationMetadata } from '../utils/pagination.js';
import { replaceDoctorAvailability } from '../models/doctorAvailabilityModel.js';
import { validateAvailabilityWindows } from '../utils/availability.js';
import { getDoctorProfileValidationError, isValidEmail, isValidIsoDate, parsePositiveInt } from '../utils/validators.js';
import { buildSlotsFromWindows } from '../utils/slotGenerator.js';
import {
  createDoctor as createDoctorRecord,
  deleteDoctor as deleteDoctorRecord,
  findDoctorById,
  findDoctorByUserId,
  findDoctors,
  findDoctorsPage,
  getDoctorAvailabilityWindows,
  getSpecializations,
  updateDoctor as updateDoctorRecord,
} from '../models/doctorModel.js';
import {
  findAppointmentsByDoctorId,
  findAppointmentsByDoctorIdPage,
  getBookedSlotsForDoctorDate,
} from '../models/appointmentModel.js';

export async function listDoctors(req, res, next) {
  try {
    const { search = '', specialization = '', hospitalId = '', availableOnly = 'false', minExperience = '0', sortBy = 'rating' } = req.query;
    const parsedHospitalId = hospitalId ? parsePositiveInt(hospitalId) : null;
    const parsedExperience = Number(minExperience);
    if (!Number.isInteger(parsedExperience) || parsedExperience < 0 || parsedExperience > 70) {
      throw new ApiError(400, 'minExperience must be a whole number between 0 and 70.');
    }
    if (!['rating', 'fee', 'experience'].includes(String(sortBy))) {
      throw new ApiError(400, 'sortBy must be rating, fee, or experience.');
    }
    if (hospitalId && !parsedHospitalId) throw new ApiError(400, 'Invalid hospitalId filter.');

    const pagination = parsePagination(req.query, { defaultPageSize: 100, maxPageSize: 100 });
    const result = await findDoctorsPage({
      search: String(search).trim().slice(0, 120),
      specialization: String(specialization).trim(),
      hospitalId: parsedHospitalId,
      availableOnly: availableOnly === 'true',
      minExperience: parsedExperience,
      sortBy: String(sortBy),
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

export async function getDoctorSpecializations(_req, res, next) {
  try {
    const specializations = await getSpecializations();
    res.status(200).json({
      success: true,
      data: specializations,
    });
  } catch (err) {
    next(err);
  }
}

export async function getDoctorById(req, res, next) {
  try {
    const doctorId = parsePositiveInt(req.params.id);
    if (!doctorId) {
      throw new ApiError(400, 'Invalid doctor ID.');
    }

    const doctor = await findDoctorById(doctorId);
    if (!doctor) {
      throw new ApiError(404, 'Doctor not found.');
    }

    const availability = await getDoctorAvailabilityWindows(doctorId);

    res.status(200).json({
      success: true,
      data: {
        ...doctor,
        availability,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getDoctorAvailableSlots(req, res, next) {
  try {
    const doctorId = parsePositiveInt(req.params.id);
    if (!doctorId) {
      throw new ApiError(400, 'Invalid doctor ID.');
    }

    const { date } = req.query;
    if (!isValidIsoDate(date)) {
      throw new ApiError(400, 'Valid query parameter date (YYYY-MM-DD) is required.');
    }

    const doctor = await findDoctorById(doctorId);
    if (!doctor) {
      throw new ApiError(404, 'Doctor not found.');
    }

    const dayOfWeek = new Date(`${date}T00:00:00Z`).getUTCDay();
    const windows = await getDoctorAvailabilityWindows(doctorId, dayOfWeek);
    const bookedSlots = await getBookedSlotsForDoctorDate(doctorId, date);
    const slots = buildSlotsFromWindows(windows, bookedSlots);

    res.status(200).json({
      success: true,
      data: {
        doctorId,
        date,
        dayOfWeek,
        isDoctorAvailable: doctor.is_available,
        slots: doctor.is_available ? slots : [],
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function createDoctor(req, res, next) {
  try {
    const validationError = getDoctorProfileValidationError(req.body);
    if (validationError) throw new ApiError(400, validationError);
    const {
      hospitalId,
      fullName,
      email,
      phone,
      specialization,
      qualifications,
      experienceYears,
      consultationFee,
      bio,
      imageUrl,
      isAvailable,
    } = req.body;

    if (!parsePositiveInt(hospitalId) || !fullName || !isValidEmail(email) || !specialization || !qualifications) {
      throw new ApiError(400, 'Valid hospitalId, fullName, email, specialization, and qualifications are required.');
    }

    const doctor = await createDoctorRecord({
      hospitalId: Number(hospitalId),
      fullName: String(fullName).trim(),
      email: String(email).trim(),
      phone,
      specialization: String(specialization).trim(),
      qualifications: String(qualifications).trim(),
      experienceYears: experienceYears !== undefined ? Number(experienceYears) : 5,
      consultationFee: consultationFee !== undefined ? Number(consultationFee) : 600,
      bio,
      imageUrl,
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
    });

    res.status(201).json({
      success: true,
      message: 'Doctor profile created successfully.',
      data: doctor,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateDoctor(req, res, next) {
  try {
    const doctorId = parsePositiveInt(req.params.id);
    if (!doctorId) {
      throw new ApiError(400, 'Invalid doctor ID.');
    }
    const validationError = getDoctorProfileValidationError(req.body, { partial: true });
    if (validationError) throw new ApiError(400, validationError);

    const updated = await updateDoctorRecord(doctorId, req.body);
    if (!updated) {
      throw new ApiError(404, 'Doctor not found.');
    }

    res.status(200).json({
      success: true,
      message: 'Doctor profile updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteDoctor(req, res, next) {
  try {
    const doctorId = parsePositiveInt(req.params.id);
    if (!doctorId) {
      throw new ApiError(400, 'Invalid doctor ID.');
    }

    const deleted = await deleteDoctorRecord(doctorId);
    if (!deleted) {
      throw new ApiError(404, 'Doctor not found.');
    }

    res.status(200).json({
      success: true,
      message: `Doctor "${deleted.full_name}" removed successfully.`,
    });
  } catch (err) {
    next(err);
  }
}

export async function getDoctorDashboard(req, res, next) {
  try {
    const doctor = await findDoctorByUserId(req.user.id);
    if (!doctor) {
      throw new ApiError(404, 'Doctor profile linked to this account was not found.');
    }

    const allAppointments = await findAppointmentsByDoctorId(doctor.id);
    const todayIso = new Date().toISOString().slice(0, 10);
    const stats = {
      total: allAppointments.length,
      upcoming: allAppointments.filter((a) => ['pending', 'confirmed'].includes(a.status) && String(a.appointment_date).slice(0, 10) >= todayIso).length,
      completed: allAppointments.filter((a) => a.status === 'completed').length,
      cancelled: allAppointments.filter((a) => a.status === 'cancelled').length,
    };

    const { status = '', search = '', dateFrom = '', dateTo = '' } = req.query;
    const pagination = parsePagination(req.query, { defaultPageSize: 20, maxPageSize: 100 });
    const result = await findAppointmentsByDoctorIdPage(doctor.id, {
      status: String(status).trim(),
      search: String(search).trim().slice(0, 120),
      dateFrom: String(dateFrom).trim(),
      dateTo: String(dateTo).trim(),
      limit: pagination.limit,
      offset: pagination.offset,
    });

    res.status(200).json({
      success: true,
      data: {
        doctor,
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

export async function updateDoctorAvailability(req, res, next) {
  try {
    const doctorId = parsePositiveInt(req.params.id);
    if (!doctorId) throw new ApiError(400, 'Invalid doctor ID.');
    const validationError = validateAvailabilityWindows(req.body?.windows);
    if (validationError) throw new ApiError(400, validationError);
    const doctor = await findDoctorById(doctorId);
    if (!doctor) throw new ApiError(404, 'Doctor not found.');

    const windows = req.body.windows.map((window) => ({
      ...window,
      slotDurationMinutes: Number(window.slotDurationMinutes ?? 30),
    }));
    await replaceDoctorAvailability(doctorId, windows);
    const availability = await getDoctorAvailabilityWindows(doctorId);
    res.status(200).json({
      success: true,
      message: 'Doctor availability schedule updated.',
      data: availability,
    });
  } catch (err) {
    next(err);
  }
}
