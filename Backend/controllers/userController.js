import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import validator from 'validator'
// import { AppDataSource } from '../data-source'
// import { User } from '../entities/User'
// import { Doctor } from '../entities/Doctor'
// import { Appointment } from '../entities/Appointment'
import { v2 as cloudinary } from 'cloudinary'
import AppDataSource from '../config/database.js'
import { User } from '../entities/User.js'
import { Doctor } from '../entities/Doctor.js'
import { Appointment } from '../entities/Appointment.js'

const userRepo = AppDataSource.getRepository(User

)
const doctorRepo = AppDataSource.getRepository(Doctor)
const appointmentRepo = AppDataSource.getRepository(Appointment)

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) {
      return res.json({ success: false, message: 'Missing details' })
    }
    if (!validator.isEmail(email)) {
      return res.json({ success: false, message: 'Invalid email' })
    }
    if (password.length < 8) {
      return res.json({ success: false, message: 'Password too short' })
    }
    const exists = await userRepo.findOneBy({ email })
    if (exists) {
      return res.json({ success: false, message: 'Email in use' })
    }
    const hash = await bcrypt.hash(password, 10)
    const newUser = userRepo.create({ name, email, password: hash })
    const saved = await userRepo.save(newUser)
    const token = jwt.sign({ id: saved.id }, process.env.JWT_SECRET)
    res.json({ success: true, token })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
}

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await userRepo.findOneBy({ email })
    if (!user) {
      return res.json({ success: false, message: 'Invalid credentials' })
    }
    const match = await bcrypt.compare(password, user.password)
    if (!match) {
      return res.json({ success: false, message: 'Invalid credentials' })
    }
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET)
    res.json({ success: true, token })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
}

export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id
    const user = await userRepo.findOne({
      select: ['id', 'name', 'email', 'phone', 'address', 'dob', 'gender', 'image'],
      where: { id: userId },
    })
    res.json({ success: true, userData: user })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
}

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id
    const { name, phone, address, dob, gender } = req.body
    if (!name || !phone || !dob || !gender) {
      return res.json({ success: false, message: 'Missing data' })
    }
    await userRepo.update(userId, { name, phone, address: JSON.parse(address), dob, gender })
    if (req.file) {
      const upload = await cloudinary.uploader.upload(req.file.path)
      await userRepo.update(userId, { image: upload.secure_url })
    }
    res.json({ success: true, message: 'Profile updated' })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
}

export const bookAppointment = async (req, res) => {
  try {
    const userId = req.user.id
    const { docId, slotDate, slotTime } = req.body
    const doc = await doctorRepo.findOneBy({ id: +docId })
    if (!doc || !doc.available) {
      return res.json({ success: false, message: 'Doctor not available' })
    }
    const slots = doc.slotsBooked || {}
    if (!slots[slotDate]) slots[slotDate] = []
    if (slots[slotDate].includes(slotTime)) {
      return res.json({ success: false, message: 'Slot not available' })
    }
    slots[slotDate].push(slotTime)
    await doctorRepo.update(doc.id, { slotsBooked: slots })

    const appt = appointmentRepo.create({
      userId,
      doctor: doc,
      slotDate,
      slotTime,
      amount: doc.fees,
      date: new Date(),
    })
    await appointmentRepo.save(appt)
    res.json({ success: true, message: 'Appointment booked' })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
}

export const listAppointment = async (req, res) => {
  try {
    const userId = req.user.id
    const list = await appointmentRepo.find({
      where: { userId },
      relations: ['doctor'],
    })
    res.json({ success: true, appointments: list })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
}

export const cancelAppointment = async (req, res) => {
  try {
    const userId = req.user.id
    const { appointmentId } = req.body
    const appt = await appointmentRepo.findOne({
      where: { id: +appointmentId },
      relations: ['doctor'],
    })
    if (!appt || appt.userId !== userId) {
      return res.json({ success: false, message: 'Unauthorized' })
    }
    appt.cancelled = true
    await appointmentRepo.save(appt)

    const slots = appt.doctor.slotsBooked || {}
    slots[appt.slotDate] = slots[appt.slotDate].filter(t => t !== appt.slotTime)
    await doctorRepo.update(appt.doctor.id, { slotsBooked: slots })

    res.json({ success: true, message: 'Appointment cancelled' })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
}
