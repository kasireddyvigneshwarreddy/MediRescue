import { ApiError } from '../utils/ApiError.js';
import { isValidEmail, isValidPhone } from '../utils/validators.js';
import { createContactMessage } from '../models/contactModel.js';
import { isHoneypotTriggered } from '../utils/spamProtection.js';

const CONTACT_LIMITS = {
  name: 120,
  email: 254,
  phone: 21,
  subject: 120,
  message: 2000,
};

export async function submitContactMessage(req, res, next) {
  try {
    const { name, email, phone, subject, message, website } = req.body;
    if (isHoneypotTriggered(website)) {
      return res.status(200).json({ success: true, message: 'Thank you for contacting MediRescue.' });
    }
    const values = { name, email, phone, subject, message };

    for (const [field, limit] of Object.entries(CONTACT_LIMITS)) {
      if (values[field] != null && String(values[field]).trim().length > limit) {
        throw new ApiError(400, `${field[0].toUpperCase()}${field.slice(1)} must be ${limit} characters or fewer.`);
      }
    }

    if (!name || String(name).trim().length < 2) {
      throw new ApiError(400, 'Please enter your name.');
    }
    if (!isValidEmail(email)) {
      throw new ApiError(400, 'Please enter a valid email address.');
    }
    if (phone && !isValidPhone(phone)) {
      throw new ApiError(400, 'Please enter a valid phone number or leave the field empty.');
    }
    if (!subject || String(subject).trim().length < 3) {
      throw new ApiError(400, 'Please enter a subject.');
    }
    if (!message || String(message).trim().length < 10) {
      throw new ApiError(400, 'Please enter a message of at least 10 characters.');
    }

    const record = await createContactMessage({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : null,
      subject: String(subject).trim(),
      message: String(message).trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for contacting MediRescue. Your inquiry has been recorded.',
      data: record,
    });
  } catch (err) {
    next(err);
  }
}
