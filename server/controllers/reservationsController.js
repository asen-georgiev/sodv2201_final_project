const mongoose = require('mongoose')
const Reservation = require('../models/Reservation')

const RESERVATION_TYPES = ['table', 'event']
const EVENT_TYPES = ['birthday', 'corporate', 'other']
const MENU_PREFERENCES = ['Regular restaurant menu', 'Vegetarian selection', 'Discuss a group menu']
const RESERVATION_STATUSES = ['pending', 'finished']
const MAX_NOTES_LENGTH = 500

function buildReservationResponse(reservation) {
    return {
        id: reservation._id.toString(),
        userId: reservation.userId.toString(),
        type: reservation.type,
        date: reservation.date,
        time: reservation.time,
        guests: reservation.guests,
        phone: reservation.phone,
        notes: reservation.notes,
        eventType: reservation.eventType,
        menuPreference: reservation.menuPreference,
        status: reservation.status,
    }
}

function validateReservation(body) {
    const { type, date, time, guests, phone, notes = '', eventType = null, menuPreference = '' } = body ?? {}

    if (
        typeof type !== 'string' ||
        typeof date !== 'string' ||
        typeof time !== 'string' ||
        typeof guests !== 'number' ||
        typeof phone !== 'string' ||
        typeof notes !== 'string' ||
        typeof menuPreference !== 'string' ||
        (eventType !== null && typeof eventType !== 'string')
    ) {
        return 'Provide valid type, date, time, guests, phone, notes, eventType, and menuPreference fields.'
    }

    if (!RESERVATION_TYPES.includes(type)) {
        return 'Choose a table reservation or a special event.'
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
        return 'Choose a valid date and time.'
    }

    const bookingDate = new Date(`${date}T${time}`)

    if (
        Number.isNaN(bookingDate.getTime()) ||
        bookingDate.getFullYear() !== Number(date.slice(0, 4)) ||
        bookingDate.getMonth() + 1 !== Number(date.slice(5, 7)) ||
        bookingDate.getDate() !== Number(date.slice(8, 10))
    ) {
        return 'Choose a valid calendar date.'
    }

    if (bookingDate <= new Date()) {
        return 'Choose a future reservation date and time.'
    }

    if (!Number.isInteger(guests) || guests < 1 || guests > 40) {
        return 'Enter a guest count between 1 and 40.'
    }

    const phoneDigits = phone.replace(/\D/g, '')

    if (!/^\+?[\d\s()-]+$/.test(phone.trim()) || !/^1?\d{10}$/.test(phoneDigits)) {
        return 'Please enter a valid phone number.'
    }

    if (notes.trim().length > MAX_NOTES_LENGTH) {
        return `Notes can be at most ${MAX_NOTES_LENGTH} characters.`
    }

    if (type === 'event' && (!EVENT_TYPES.includes(eventType) || !MENU_PREFERENCES.includes(menuPreference))) {
        return 'Please complete the special event fields.'
    }

    return null
}

function buildReservationFields(body) {
    const { type, date, time, guests, phone, notes = '', eventType = null, menuPreference = '' } = body

    return {
        type,
        date,
        time,
        guests,
        phone: phone.trim(),
        notes: notes.trim(),
        eventType: type === 'event' ? eventType : null,
        menuPreference: type === 'event' ? menuPreference : '',
    }
}

async function createReservation(req, res, next) {
    try {
        const validationMessage = validateReservation(req.body)

        if (validationMessage) {
            return res.status(400).json({
                message: validationMessage,
            })
        }
        const existingReservation = await Reservation.findOne({
            userId: req.user._id,
            date: req.body.date,
            time: req.body.time,
            status: 'pending',
        })

        if (existingReservation) {
            return res.status(409).json({
                message: 'You already have a reservation for this date and time.',
            })
        }
        const reservation = await Reservation.create({
            userId: req.user._id,
            ...buildReservationFields(req.body),
            status: 'pending',
        })

        return res.status(201).json({
            reservation: buildReservationResponse(reservation),
        })
    } catch (error) {
        next(error)
    }
}

async function getMyReservations(req, res, next) {
    try {
        const reservations = await Reservation.find({
            userId: req.user._id,
        }).sort({ date: -1, time: -1 })

        return res.status(200).json({
            reservations: reservations.map(buildReservationResponse),
        })
    } catch (error) {
        next(error)
    }
}

async function updateReservation(req, res, next) {
    try {
        const { id } = req.params

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: 'Provide a valid reservation id.',
            })
        }

        const validationMessage = validateReservation(req.body)

        if (validationMessage) {
            return res.status(400).json({
                message: validationMessage,
            })
        }

        const reservation = await Reservation.findOne({
            _id: id,
            userId: req.user._id,
        })

        if (!reservation) {
            return res.status(404).json({
                message: 'Reservation not found.',
            })
        }

        if (reservation.status === 'finished') {
            return res.status(400).json({
                message: 'Finished reservations cannot be edited.',
            })
        }
        const existingReservation = await Reservation.findOne({
            _id: { $ne: id },
            userId: req.user._id,
            date: req.body.date,
            time: req.body.time,
            status: 'pending',
        })

        if (existingReservation) {
            return res.status(409).json({
                message: 'You already have a reservation for this date and time.',
            })
        }
        reservation.set(buildReservationFields(req.body))

        await reservation.save()

        return res.status(200).json({
            reservation: buildReservationResponse(reservation),
        })
    } catch (error) {
        next(error)
    }
}

async function cancelReservation(req, res, next) {
    try {
        const { id } = req.params

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: 'Provide a valid reservation ID.',
            })
        }

        const reservation = await Reservation.findOneAndDelete({
            _id: id,
            userId: req.user._id,
            status: 'pending',
        })

        if (!reservation) {
            return res.status(404).json({
                message: 'Pending reservation not found or no longer cancellable.',
            })
        }

        return res.status(200).json({
            message: 'Reservation cancelled successfully.',
        })
    } catch (error) {
        next(error)
    }
}

async function getAllReservations(req, res, next) {
    try {
        const reservations = await Reservation.find().sort({ date: -1, time: -1 })

        return res.status(200).json({
            reservations: reservations.map(buildReservationResponse),
        })
    } catch (error) {
        next(error)
    }
}

async function updateReservationStatus(req, res, next) {
    try {
        const { id } = req.params
        const { status } = req.body ?? {}

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: 'Provide a valid reservation id.',
            })
        }

        if (!RESERVATION_STATUSES.includes(status)) {
            return res.status(400).json({
                message: 'Status must be pending or finished.',
            })
        }

        const reservation = await Reservation.findById(id)

        if (!reservation) {
            return res.status(404).json({
                message: 'Reservation not found.',
            })
        }

        reservation.status = status

        await reservation.save()

        return res.status(200).json({
            reservation: buildReservationResponse(reservation),
        })
    } catch (error) {
        next(error)
    }
}

module.exports = {
    createReservation,
    getMyReservations,
    updateReservation,
    cancelReservation,
    getAllReservations,
    updateReservationStatus,
}
