import { Doctor } from '../models/model.doctor.js';
import { uploadImageBuffer, deleteCloudinaryImage } from '../utils/cloudinary.js';

/**
 * Get all doctors strictly from MongoDB (sorted by order/name)
 */
export const getDoctors = async (req, res) => {
  try {
    const includeReferralDesk = String(req.query.includeReferralDesk || '').toLowerCase() === 'true';
    const filter = includeReferralDesk ? {} : { isReferralOnly: { $ne: true } };
    const doctors = await Doctor.find(filter).sort({ order: 1, name: 1 }).lean();
    return res.json({ success: true, data: doctors });
  } catch (error) {
    console.error('[getDoctors]', error);
    return res.status(500).json({ success: false, message: 'Error fetching doctors', data: [] });
  }
};

/**
 * Get doctor by ID
 */
export const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).lean();
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    return res.json({ success: true, data: doctor });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Create Doctor with Cloudinary image upload (Admin only)
 */
export const createDoctor = async (req, res) => {
  try {
    const { name, specialization, qualification, experience, schedule, phone, about, order } = req.body;

    if (!name || !specialization || !qualification) {
      return res.status(400).json({
        success: false,
        message: 'Doctor name, specialization, and qualification are required',
      });
    }

    let imageUrl = null;
    let cloudinaryPublicId = null;

    // Handle Cloudinary upload if an image was provided
    if (req.file) {
      const uploadRes = await uploadImageBuffer(
        req.file.buffer,
        'newlifecare/doctors',
        req.file.mimetype
      );
      imageUrl = uploadRes.url;
      cloudinaryPublicId = uploadRes.publicId;
    } else if (req.body.imageUrl) {
      imageUrl = req.body.imageUrl;
    }

    let parsedSchedule = [];
    if (schedule) {
      try {
        parsedSchedule = typeof schedule === 'string' ? JSON.parse(schedule) : schedule;
      } catch (_) {
        parsedSchedule = [{ day: 'Mon–Sat', time: schedule }];
      }
    }

    const doctor = new Doctor({
      name,
      specialization,
      qualification,
      experience: experience || '',
      imageUrl,
      cloudinaryPublicId,
      schedule: parsedSchedule,
      phone: phone || '',
      about: about || '',
      order: order ? Number(order) : 0,
    });

    await doctor.save();

    return res.status(201).json({
      success: true,
      message: 'Doctor added successfully',
      data: doctor,
    });
  } catch (error) {
    console.error('[createDoctor]', error);
    return res.status(500).json({ success: false, message: 'Error adding doctor' });
  }
};

/**
 * Update Doctor with optional new Cloudinary image (Admin only)
 */
export const updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.findById(id);

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    const { name, specialization, qualification, experience, schedule, phone, about, available, order } = req.body;

    if (name) doctor.name = name;
    if (specialization) doctor.specialization = specialization;
    if (qualification) doctor.qualification = qualification;
    if (experience !== undefined) doctor.experience = experience;
    if (phone !== undefined) doctor.phone = phone;
    if (about !== undefined) doctor.about = about;
    if (available !== undefined) doctor.available = available === 'true' || available === true;
    if (order !== undefined) doctor.order = Number(order);

    if (schedule) {
      try {
        doctor.schedule = typeof schedule === 'string' ? JSON.parse(schedule) : schedule;
      } catch (_) {
        doctor.schedule = [{ day: 'Mon–Sat', time: schedule }];
      }
    }

    // New image upload to Cloudinary
    if (req.file) {
      // Delete previous image from Cloudinary if existed
      if (doctor.cloudinaryPublicId) {
        await deleteCloudinaryImage(doctor.cloudinaryPublicId);
      }

      const uploadRes = await uploadImageBuffer(
        req.file.buffer,
        'newlifecare/doctors',
        req.file.mimetype
      );
      doctor.imageUrl = uploadRes.url;
      doctor.cloudinaryPublicId = uploadRes.publicId;
    } else if (req.body.imageUrl) {
      doctor.imageUrl = req.body.imageUrl;
    }

    await doctor.save();

    return res.json({
      success: true,
      message: 'Doctor profile updated successfully',
      data: doctor,
    });
  } catch (error) {
    console.error('[updateDoctor]', error);
    return res.status(500).json({ success: false, message: 'Error updating doctor profile' });
  }
};

/**
 * Delete Doctor (Admin only)
 */
export const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    if (doctor.cloudinaryPublicId) {
      await deleteCloudinaryImage(doctor.cloudinaryPublicId);
    }

    await Doctor.findByIdAndDelete(req.params.id);

    return res.json({ success: true, message: 'Doctor deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error deleting doctor' });
  }
};
