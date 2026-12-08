import { Router } from 'express';
import { createBooking, getBookingById, uploadPrescription } from '../controllers/controller.booking.js';
import { middlewarePrescriptionUpload } from '../middleware/middleware.upload.js';

export const routeBooking = Router();

routeBooking.post('/prescription', middlewarePrescriptionUpload.single('prescription'), uploadPrescription);
routeBooking.post('/', createBooking);
routeBooking.get('/', getBookingById);
routeBooking.get('/:id', getBookingById);
