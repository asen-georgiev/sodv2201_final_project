import { useState } from 'react'
import { isAxiosError } from 'axios'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminStats from '@/components/admin/AdminStats'
import AdminFilters from '@/components/admin/AdminFilters'
import useData from '@/hooks/useData'
import ReservationsTable from '@/components/admin/ReservationsTable'
import type { ReservationStatus } from '@/types/reservation'

const statusOptions = [
    { label: 'All statuses', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Finished', value: 'finished' },
]

function getErrorMessage(error: unknown): string {
    if (isAxiosError<{ message?: string }>(error)) {
        return (
            error.response?.data?.message ??
            'Unable to contact the server. Please try again.'
        )
    }

    return 'An unexpected error occurred. Please try again.'
}

export function AdminReservationsPage() {
    const {
        reservations,
        users,
        loading,
        errors,
        updateReservationStatus,
    } = useData()
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('all')
    const [actionError, setActionError] = useState('')

    const stats = [
        {
            label: 'Total bookings',
            value: reservations.length,
        },
        {
            label: 'Pending',
            value: reservations.filter(
                reservation => reservation.status === 'pending',
            ).length,
        },
        {
            label: 'Finished',
            value: reservations.filter(
                reservation => reservation.status === 'finished',
            ).length,
        },
    ]

    const searchTerm = search.trim().toLowerCase()

    const filteredReservations = reservations.filter(reservation => {
        const customer = users.find(
            user => user.id === reservation.userId,
        )

        const matchesSearch =
            reservation.id.toLowerCase().includes(searchTerm) ||
            (customer?.name.toLowerCase().includes(searchTerm) ?? false) ||
            (customer?.email.toLowerCase().includes(searchTerm) ?? false) ||
            reservation.type.toLowerCase().includes(searchTerm) ||
            (reservation.eventType?.toLowerCase().includes(searchTerm) ?? false)

        const matchesStatus =
            status === 'all' || reservation.status === status

        return matchesSearch && matchesStatus
    })

    async function handleStatusChange(id: string, status: ReservationStatus) {
        setActionError('')

        try {
            await updateReservationStatus(id, status)
        } catch (error) {
            setActionError(getErrorMessage(error))
        }
    }

    return (
        <>
            <AdminPageHeader
                title="Reservations"
                description="Table reservations and events in one list. Finish them after the visit."
            />

            {errors.reservations && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTitle>Could not load reservations</AlertTitle>
                    <AlertDescription>{errors.reservations}</AlertDescription>
                </Alert>
            )}

            {errors.users && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTitle>Could not load guest information</AlertTitle>
                    <AlertDescription>{errors.users}</AlertDescription>
                </Alert>
            )}

            {actionError && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTitle>Could not update the reservation</AlertTitle>
                    <AlertDescription>{actionError}</AlertDescription>
                </Alert>
            )}

            <AdminStats items={stats} />

            <AdminFilters
                search={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search guests or events…"
                filter={status}
                onFilterChange={setStatus}
                filterLabel="Filter by reservation status"
                filterOptions={statusOptions}
                resultCount={filteredReservations.length}
            />

            {loading.reservations || loading.users ? (
                <p className="py-12 text-center text-stone-500">
                    Loading reservations and guests…
                </p>
            ) : errors.reservations || errors.users ? null : (
                <ReservationsTable
                    reservations={filteredReservations}
                    users={users}
                    totalReservations={reservations.length}
                    onStatusChange={handleStatusChange}
                />
            )}
        </>
    )
}
