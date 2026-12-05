import { useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { CalendarDays, ArrowRight } from 'lucide-react'

import type { ReservationInput } from '@/services/reservationsService'
import type { User } from '@/types/user'
import type { Reservation, EventType } from '@/types/reservation'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'

import ReservationConfirmationDialog from './ReservationConfirmationDialog'

interface ReservationFormProps {
    currentUser: User | null
    createReservation: (input: ReservationInput) => Promise<Reservation>
}

const timeOptions = [
    '17:00',
    '17:30',
    '18:00',
    '18:30',
    '19:00',
    '19:30',
    '20:00',
]

const eventOptions: { value: EventType; label: string }[] = [
    { value: 'birthday', label: 'Birthday' },
    { value: 'corporate', label: 'Corporate gathering' },
    { value: 'other', label: 'Other celebration' },
]

const menuOptions = [
    'Regular restaurant menu',
    'Vegetarian selection',
    'Discuss a group menu',
]

function initialForm(phone: string): ReservationInput {
    return {
        type: 'table',
        date: '',
        time: '',
        guests: 2,
        phone,
        notes: '',
        eventType: null,
        menuPreference: '',
    }
}

export default function ReservationForm({
                                            currentUser,
                                            createReservation,
                                        }: ReservationFormProps) {
    const navigate = useNavigate()

    const [formData, setFormData] = useState<ReservationInput>(
        () => initialForm(currentUser?.phone ?? ''),
    )
    const [message, setMessage] = useState('')
    const [showConfirmation, setShowConfirmation] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const submittingRef = useRef(false)

    const today = new Date()
    const minimumDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0'),
    ].join('-')

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()

        if (submittingRef.current) return

        setMessage('')

        if (!currentUser || currentUser.role !== 'customer') {
            setMessage('Sign in with a customer account to make a reservation.')
            return
        }

        if (!formData.date || !timeOptions.includes(formData.time)) {
            setMessage('Choose a valid date and time.')
            return
        }

        const bookingDate = new Date(`${formData.date}T${formData.time}`)

        if (
            Number.isNaN(bookingDate.getTime()) ||
            bookingDate <= new Date()
        ) {
            setMessage('Choose a future reservation date and time.')
            return
        }

        if (
            !Number.isInteger(formData.guests) ||
            formData.guests < 1 ||
            formData.guests > 40
        ) {
            setMessage('Enter a guest count between 1 and 40.')
            return
        }

        const phone = formData.phone.trim()
        const phoneDigits = phone.replace(/\D/g, '')

        if (
            !/^\+?[\d\s()-]+$/.test(phone) ||
            !/^1?\d{10}$/.test(phoneDigits)
        ) {
            setMessage('Please enter a valid phone number.')
            return
        }

        if (
            formData.type === 'event' &&
            (
                !formData.eventType ||
                !menuOptions.includes(formData.menuPreference)
            )
        ) {
            setMessage('Please complete the special event fields.')
            return
        }

        if (formData.notes.trim().length > 500) {
            setMessage('Special requests can be at most 500 characters.')
            return
        }

        const input: ReservationInput = {
            ...formData,
            phone,
            notes: formData.notes.trim(),
            eventType: formData.type === 'table' ? null : formData.eventType,
            menuPreference:
                formData.type === 'table' ? '' : formData.menuPreference,
        }

        submittingRef.current = true
        setIsSubmitting(true)

        try {
            await createReservation(input)

            setFormData(initialForm(currentUser.phone))
            setShowConfirmation(true)
        } catch (error) {
            if (isAxiosError<{ message?: string }>(error)) {
                setMessage(
                    error.response?.data?.message ??
                    'Failed to create reservation. Please try again.',
                )
            } else {
                setMessage(
                    error instanceof Error
                        ? error.message
                        : 'Failed to create reservation. Please try again.',
                )
            }
        } finally {
            submittingRef.current = false
            setIsSubmitting(false)
        }
    }

    if (!currentUser) {
        return (
            <Card className="rounded-xl border-stone-200 bg-white shadow-none">
                <CardContent className="space-y-4">
                    <h2 className="text-2xl font-semibold text-stone-900">
                        Save your seat.
                    </h2>

                    <p className="text-stone-600">
                        Sign in to book a table or special event.
                    </p>

                    <Button
                        type="button"
                        onClick={() => navigate('/login')}
                        className="h-auto bg-orange-600 px-5 py-3 text-white hover:bg-orange-700"
                    >
                        Sign in
                        <ArrowRight className="size-4" />
                    </Button>
                </CardContent>
            </Card>
        )
    }

    if (currentUser.role !== 'customer') {
        return (
            <Card className="rounded-xl border-stone-200 bg-white shadow-none">
                <CardContent>
                    <p className="text-stone-600">
                        Reservations are available to customer accounts only.
                    </p>
                </CardContent>
            </Card>
        )
    }

    return (
        <>
            <Card className="min-w-0 w-full rounded-xl border-stone-200 bg-white shadow-none">
                <CardContent>
                    <form onSubmit={handleSubmit} noValidate>
                        <fieldset
                            disabled={isSubmitting}
                            className="min-w-0 space-y-5 border-0 p-0"
                        >
                            <h2 className="text-2xl font-semibold text-stone-900">
                                Make a reservation
                            </h2>

                            <Tabs
                                value={formData.type}
                                onValueChange={value => {
                                    if (
                                        !submittingRef.current &&
                                        (value === 'table' || value === 'event')
                                    ) {
                                        setFormData(previous => ({
                                            ...previous,
                                            type: value,
                                        }))
                                        setMessage('')
                                    }
                                }}
                            >
                                <TabsList className="grid h-12! w-full grid-cols-2 p-1">
                                    <TabsTrigger
                                        value="table"
                                        disabled={isSubmitting}
                                        className="h-full py-0"
                                    >
                                        <CalendarDays className="size-4 text-emerald-700" />
                                        Table reservation
                                    </TabsTrigger>

                                    <TabsTrigger
                                        value="event"
                                        disabled={isSubmitting}
                                        className="h-full py-0"
                                    >
                                        Special event
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="reservation-name">
                                        Full name
                                    </Label>
                                    <Input
                                        id="reservation-name"
                                        value={currentUser.name}
                                        readOnly
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="reservation-email">
                                        Email address
                                    </Label>
                                    <Input
                                        id="reservation-email"
                                        type="email"
                                        value={currentUser.email}
                                        readOnly
                                    />
                                </div>

                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor="reservation-date">Date</Label>
                                    <Input
                                        id="reservation-date"
                                        type="date"
                                        min={minimumDate}
                                        value={formData.date}
                                        onChange={event =>
                                            setFormData(previous => ({
                                                ...previous,
                                                date: event.target.value,
                                            }))
                                        }
                                        required
                                    />
                                </div>

                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor="reservation-time">Time</Label>

                                    <Select
                                        value={formData.time}
                                        disabled={isSubmitting}
                                        onValueChange={value => {
                                            if (value !== null) {
                                                setFormData(previous => ({
                                                    ...previous,
                                                    time: value,
                                                }))
                                            }
                                        }}
                                        required
                                    >
                                        <SelectTrigger
                                            id="reservation-time"
                                            className="h-9! w-full"
                                        >
                                            <SelectValue>
                                                {formData.time || 'Choose time'}
                                            </SelectValue>
                                        </SelectTrigger>

                                        <SelectContent>
                                            {timeOptions.map(time => (
                                                <SelectItem key={time} value={time}>
                                                    {time}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="reservation-guests">
                                        Number of guests
                                    </Label>
                                    <Input
                                        id="reservation-guests"
                                        type="number"
                                        min={1}
                                        max={40}
                                        step={1}
                                        value={formData.guests}
                                        onChange={event =>
                                            setFormData(previous => ({
                                                ...previous,
                                                guests: Number(event.target.value),
                                            }))
                                        }
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="reservation-phone">
                                        Phone number
                                    </Label>
                                    <Input
                                        id="reservation-phone"
                                        type="tel"
                                        autoComplete="tel"
                                        value={formData.phone}
                                        onChange={event =>
                                            setFormData(previous => ({
                                                ...previous,
                                                phone: event.target.value,
                                            }))
                                        }
                                        required
                                    />
                                </div>
                            </div>

                            {formData.type === 'event' && (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="min-w-0 space-y-2">
                                        <Label htmlFor="reservation-event">
                                            Event type
                                        </Label>

                                        <Select
                                            value={formData.eventType ?? ''}
                                            disabled={isSubmitting}
                                            onValueChange={value => {
                                                const selected = eventOptions.find(
                                                    option => option.value === value,
                                                )

                                                if (selected) {
                                                    setFormData(previous => ({
                                                        ...previous,
                                                        eventType: selected.value,
                                                    }))
                                                }
                                            }}
                                            required
                                        >
                                            <SelectTrigger
                                                id="reservation-event"
                                                className="h-9! w-full"
                                            >
                                                <SelectValue>
                                                    {eventOptions.find(
                                                        option =>
                                                            option.value ===
                                                            formData.eventType,
                                                    )?.label ?? 'Select event type'}
                                                </SelectValue>
                                            </SelectTrigger>

                                            <SelectContent>
                                                {eventOptions.map(option => (
                                                    <SelectItem
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="min-w-0 space-y-2">
                                        <Label htmlFor="reservation-menu">
                                            Menu preference
                                        </Label>

                                        <Select
                                            value={formData.menuPreference}
                                            disabled={isSubmitting}
                                            onValueChange={value => {
                                                if (value !== null) {
                                                    setFormData(previous => ({
                                                        ...previous,
                                                        menuPreference: value,
                                                    }))
                                                }
                                            }}
                                            required
                                        >
                                            <SelectTrigger
                                                id="reservation-menu"
                                                className="h-9! w-full"
                                            >
                                                <SelectValue>
                                                    {formData.menuPreference ||
                                                        'Select menu preference'}
                                                </SelectValue>
                                            </SelectTrigger>

                                            <SelectContent>
                                                {menuOptions.map(option => (
                                                    <SelectItem
                                                        key={option}
                                                        value={option}
                                                    >
                                                        {option}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="reservation-notes">
                                    Special requests (optional)
                                </Label>
                                <Textarea
                                    id="reservation-notes"
                                    value={formData.notes}
                                    onChange={event =>
                                        setFormData(previous => ({
                                            ...previous,
                                            notes: event.target.value,
                                        }))
                                    }
                                    maxLength={500}
                                    rows={3}
                                    placeholder="Dietary needs, accessibility, or a special occasion..."
                                    className="min-h-24"
                                />
                            </div>

                            <div className="flex items-start gap-3 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">
                                <CalendarDays className="mt-0.5 size-4 shrink-0" />
                                <span>
                                    Choose a future date and time. Your confirmation
                                    will appear after your reservation is saved.
                                </span>
                            </div>

                            {message && (
                                <p role="alert" className="text-sm text-red-700">
                                    {message}
                                </p>
                            )}

                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="h-auto bg-orange-600 px-5 py-3 text-white hover:bg-orange-700"
                            >
                                {isSubmitting
                                    ? 'Submitting…'
                                    : 'Request reservation'}
                                <ArrowRight className="size-4" />
                            </Button>
                        </fieldset>
                    </form>
                </CardContent>
            </Card>

            {showConfirmation && (
                <ReservationConfirmationDialog
                    onClose={() => setShowConfirmation(false)}
                />
            )}
        </>
    )
}
