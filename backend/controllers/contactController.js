import { ApiError } from '../utils/ApiError.js';
import { isValidEmail } from '../utils/validators.js';
import { createContactMessage } from '../models/contactModel.js';

export async function submitContactMessage(req, res, next) {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || String(name).trim().length < 2) {
      throw new ApiError(400, 'Please enter your name.');
    }
    if (!isValidEmail(email)) {
      throw new ApiError(400, 'Please enter a valid email address.');
    }
    if (!subject || String(subject).trim().length < 3) {
      throw new ApiError(400, 'Please enter a subject.');
    }
    if (!message || String(message).trim().length < 10) {
      throw new ApiError(400, 'Please enter a message of at least 10 characters.');
    }

    const record = await createContactMessage({
      name: String(name).trim(),
      email: String(email).trim(),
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
