import { ApiError } from '../utils/ApiError.js';
import { getHospitalProfileValidationError, normalizeFacilities, parsePositiveInt } from '../utils/validators.js';
import {
  createHospital as createHospitalRecord,
  deleteHospital as deleteHospitalRecord,
  findHospitalById,
  findHospitals,
  getHospitalFilters,
  updateHospital as updateHospitalRecord,
} from '../models/hospitalModel.js';
import { findDoctors } from '../models/doctorModel.js';

export async function listHospitals(req, res, next) {
  try {
    const { search = '', city = '', facility = '', emergencyOnly = 'false' } = req.query;
    const hospitals = await findHospitals({
      search: String(search).trim(),
      city: String(city).trim(),
      facility: String(facility).trim(),
      emergencyOnly: emergencyOnly === 'true',
    });

    res.status(200).json({
      success: true,
      count: hospitals.length,
      data: hospitals,
    });
  } catch (err) {
    next(err);
  }
}

export async function getHospitalFilterOptions(_req, res, next) {
  try {
    const filters = await getHospitalFilters();
    res.status(200).json({
      success: true,
      data: filters,
    });
  } catch (err) {
    next(err);
  }
}

export async function getHospitalById(req, res, next) {
  try {
    const hospitalId = parsePositiveInt(req.params.id);
    if (!hospitalId) {
      throw new ApiError(400, 'Invalid hospital ID.');
    }

    const hospital = await findHospitalById(hospitalId);
    if (!hospital) {
      throw new ApiError(404, 'Hospital not found.');
    }

    const doctors = await findDoctors({ hospitalId });

    res.status(200).json({
      success: true,
      data: {
        ...hospital,
        doctors,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function createHospital(req, res, next) {
  try {
    const validationError = getHospitalProfileValidationError(req.body);
    if (validationError) throw new ApiError(400, validationError);
    const {
      name,
      description,
      address,
      city,
      state,
      pincode,
      phone,
      emergencyPhone,
      email,
      imageUrl,
      facilities,
      bedCapacity,
      emergencyAvailable,
      openingHours,
      rating,
    } = req.body;

    if (!name || !description || !address || !city || !state || !phone) {
      throw new ApiError(400, 'Name, description, address, city, state, and phone are required.');
    }

    const hospital = await createHospitalRecord({
      name: String(name).trim(),
      description: String(description).trim(),
      address: String(address).trim(),
      city: String(city).trim(),
      state: String(state).trim(),
      pincode,
      phone: String(phone).trim(),
      emergencyPhone,
      email,
      imageUrl,
      facilities: normalizeFacilities(facilities),
      bedCapacity: bedCapacity !== undefined ? Number(bedCapacity) : 100,
      emergencyAvailable: emergencyAvailable !== undefined ? Boolean(emergencyAvailable) : true,
      openingHours,
      rating: rating !== undefined ? Number(rating) : 4.5,
    });

    res.status(201).json({
      success: true,
      message: 'Hospital created successfully.',
      data: hospital,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateHospital(req, res, next) {
  try {
    const hospitalId = parsePositiveInt(req.params.id);
    if (!hospitalId) {
      throw new ApiError(400, 'Invalid hospital ID.');
    }

    const validationError = getHospitalProfileValidationError(req.body, { partial: true });
    if (validationError) throw new ApiError(400, validationError);
    const payload = { ...req.body };
    if (payload.facilities !== undefined) {
      payload.facilities = normalizeFacilities(payload.facilities);
    }

    const updated = await updateHospitalRecord(hospitalId, payload);
    if (!updated) {
      throw new ApiError(404, 'Hospital not found.');
    }

    res.status(200).json({
      success: true,
      message: 'Hospital updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteHospital(req, res, next) {
  try {
    const hospitalId = parsePositiveInt(req.params.id);
    if (!hospitalId) {
      throw new ApiError(400, 'Invalid hospital ID.');
    }

    const deleted = await deleteHospitalRecord(hospitalId);
    if (!deleted) {
      throw new ApiError(404, 'Hospital not found.');
    }

    res.status(200).json({
      success: true,
      message: `Hospital "${deleted.name}" removed successfully.`,
    });
  } catch (err) {
    next(err);
  }
}
