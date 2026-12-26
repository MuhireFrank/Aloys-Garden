import Room from '../models/Room.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function cleanRoomData(body) {
  const data = {
    name: String(body.name || '').trim(),
    description: String(body.description || '').trim(),
    capacity: Number(body.capacity),
    amenities: Array.isArray(body.amenities)
      ? body.amenities.map((a) => String(a).trim()).filter(Boolean)
      : String(body.amenities || '')
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean),
    images: Array.isArray(body.images)
      ? body.images.map((u) => String(u).trim()).filter(Boolean)
      : [],
  };
  if (body.price !== '' && body.price !== null && body.price !== undefined) {
    data.price = Number(body.price);
  } else {
    data.price = null;
  }
  if (body.availabilityStatus) data.availabilityStatus = body.availabilityStatus;
  if (body.active !== undefined) data.active = Boolean(body.active);
  if (body.displayOrder !== undefined) data.displayOrder = Number(body.displayOrder) || 0;
  return data;
}

export async function listPublicRooms(req, res) {
  const rooms = await Room.find({ active: true }).sort({ displayOrder: 1, createdAt: 1 }).lean();
  return sendSuccess(res, { rooms });
}

export async function getPublicRoom(req, res) {
  const room = await Room.findOne({ _id: req.params.id, active: true }).lean();
  if (!room) throw new AppError('Room not found.', 404);
  return sendSuccess(res, { room });
}

export async function listAllRooms(req, res) {
  const rooms = await Room.find().sort({ displayOrder: 1, createdAt: 1 }).lean();
  return sendSuccess(res, { rooms });
}

export async function createRoom(req, res) {
  const data = cleanRoomData(req.body || {});
  if (!data.name || !data.description || !Number.isInteger(data.capacity) || data.capacity < 1) {
    throw new AppError('Room name, description and a valid guest capacity are required.', 400);
  }
  const room = await Room.create(data);
  return sendSuccess(res, { room }, 'Room created.', 201);
}

export async function updateRoom(req, res) {
  const data = cleanRoomData(req.body || {});
  if (!data.name || !data.description || !Number.isInteger(data.capacity) || data.capacity < 1) {
    throw new AppError('Room name, description and a valid guest capacity are required.', 400);
  }
  const room = await Room.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after', runValidators: true }).lean();
  if (!room) throw new AppError('Room not found.', 404);
  return sendSuccess(res, { room }, 'Room updated.');
}

export async function deleteRoom(req, res) {
  const room = await Room.findById(req.params.id);
  if (!room) throw new AppError('Room not found.', 404);
  room.active = false;
  room.availabilityStatus = 'unavailable';
  await room.save();
  return sendSuccess(res, { room }, 'Room deactivated.');
}
