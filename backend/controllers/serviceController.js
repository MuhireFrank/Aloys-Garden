import Service from '../models/Service.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function cleanServiceData(body) {
  const data = {
    name: String(body.name || '').trim(),
    description: String(body.description || '').trim(),
    image: String(body.image || '').trim(),
    price: body.price === '' || body.price === null || body.price === undefined ? null : Number(body.price),
  };
  if (body.active !== undefined) data.active = Boolean(body.active);
  if (body.displayOrder !== undefined) data.displayOrder = Number(body.displayOrder) || 0;
  return data;
}

export async function listPublicServices(req, res) {
  const services = await Service.find({ active: true }).sort({ displayOrder: 1, createdAt: 1 }).lean();
  return sendSuccess(res, { services });
}

export async function listAllServices(req, res) {
  const services = await Service.find().sort({ displayOrder: 1, createdAt: 1 }).lean();
  return sendSuccess(res, { services });
}

export async function createService(req, res) {
  const data = cleanServiceData(req.body || {});
  if (!data.name || !data.description) throw new AppError('Service name and description are required.', 400);
  const service = await Service.create(data);
  return sendSuccess(res, { service }, 'Service created.', 201);
}

export async function updateService(req, res) {
  const data = cleanServiceData(req.body || {});
  if (!data.name || !data.description) throw new AppError('Service name and description are required.', 400);
  const service = await Service.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after', runValidators: true }).lean();
  if (!service) throw new AppError('Service not found.', 404);
  return sendSuccess(res, { service }, 'Service updated.');
}

export async function deleteService(req, res) {
  const service = await Service.findByIdAndDelete(req.params.id);
  if (!service) throw new AppError('Service not found.', 404);
  return sendSuccess(res, null, 'Service deleted.');
}
