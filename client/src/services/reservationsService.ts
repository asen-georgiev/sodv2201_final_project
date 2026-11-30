import api from '@/services/api'
import type {
    Reservation,
    ReservationStatus,
} from '@/types/reservation'

export type ReservationInput = Omit<
    Reservation,
    'id' | 'userId' | 'status'
>

async function createReservation(
    input: ReservationInput,
): Promise<Reservation> {
    const response = await api.post<{ reservation: Reservation }>(
        '/reservations',
        input,
    )

    return response.data.reservation
}

async function getMyReservations(): Promise<Reservation[]> {
    const response = await api.get<{ reservations: Reservation[] }>(
        '/reservations/me',
    )

    return response.data.reservations
}

async function getAllReservations(): Promise<Reservation[]> {
    const response = await api.get<{ reservations: Reservation[] }>(
        '/reservations',
    )

    return response.data.reservations
}

async function updateReservation(
    id: string,
    input: ReservationInput,
): Promise<Reservation> {
    const response = await api.patch<{ reservation: Reservation }>(
        `/reservations/${id}`,
        input,
    )

    return response.data.reservation
}

async function cancelReservation(id: string): Promise<void> {
    await api.delete(`/reservations/${id}`)
}

async function updateReservationStatus(
    id: string,
    status: ReservationStatus,
): Promise<Reservation> {
    const response = await api.patch<{ reservation: Reservation }>(
        `/reservations/${id}/status`,
        { status },
    )

    return response.data.reservation
}

export default {
    createReservation,
    getMyReservations,
    getAllReservations,
    updateReservation,
    cancelReservation,
    updateReservationStatus,
}
