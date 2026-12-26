import ContactMessage from '../models/ContactMessage.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { EMAIL_REGEX, validateContactFields } from '../utils/validators.js';

export async function createMessage(req, res) {
  const { name, email, phone = '', subject, message } = req.body || {};
  const errors = validateContactFields({ name, email, phone }, false);
  if (!subject || String(subject).trim().length < 3 || String(subject).trim().length > 180) {
    errors.push('Subject must be between 3 and 180 characters.');
  }
  if (!message || String(message).trim().length < 10 || String(message).trim().length > 5000) {
    errors.push('Message must be between 10 and 5000 characters.');
  }
  if (phone && !/^[+\d\s().-]{7,30}$/.test(String(phone).trim())) {
    errors.push('Please provide a valid phone number.');
  }
  if (email && !EMAIL_REGEX.test(String(email).trim())) errors.push('Invalid email address.');
  if (errors.length) throw new AppError(errors.join(' '), 400, errors);

  const contact = await ContactMessage.create({
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    phone: String(phone).trim(),
    subject: String(subject).trim(),
    message: String(message).trim(),
  });
  return sendSuccess(res, { id: contact._id }, 'Thank you. Your message has been sent to management.', 201);
}

export async function listMessages(req, res) {
  const { read, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (read === 'true' || read === 'false') filter.read = read === 'true';
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const [messages, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum).lean(),
    ContactMessage.countDocuments(filter),
  ]);
  return sendSuccess(res, {
    messages,
    pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  });
}

export async function markRead(req, res) {
  const { read = true } = req.body || {};
  const message = await ContactMessage.findByIdAndUpdate(req.params.id, { read: Boolean(read) }, { returnDocument: 'after' }).lean();
  if (!message) throw new AppError('Message not found.', 404);
  return sendSuccess(res, { message }, 'Message updated.');
}

export async function deleteMessage(req, res) {
  const message = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!message) throw new AppError('Message not found.', 404);
  return sendSuccess(res, null, 'Message deleted.');
}
