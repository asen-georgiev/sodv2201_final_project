import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { isAxiosError } from 'axios'

import { DataContext } from './DataContext'
import type { DataErrors, DataLoading } from './DataContext'
import useAuth from '@/hooks/useAuth'

import menuService from '@/services/menuService'
import usersService from '@/services/userService'
import ordersService from '@/services/ordersService'
import reservationsService from '@/services/reservationsService'

import type { MenuItemInput } from '@/services/menuService'
import type { CustomerUpdateInput } from '@/services/userService'
import type { ReservationInput } from '@/services/reservationsService'

import type { MenuItem } from '@/types/menu'
import type { User } from '@/types/user'
import type { Order, OrderStatus } from '@/types/order'
import type {
    Reservation,
    ReservationStatus,
} from '@/types/reservation'

interface DataProviderProps {
    children: ReactNode
}

interface DataSessionProviderProps extends DataProviderProps {
    currentUser: User | null
    authLoading: boolean
}

function getErrorMessage(error: unknown): string {
    if (isAxiosError<{ message?: string }>(error)) {
        return (
            error.response?.data?.message ??
            'Unable to contact the server. Please try again.'
        )
    }

    return 'An unexpected error occurred. Please try again.'
}

export default function DataProvider({ children }: DataProviderProps) {
    const { currentUser, isLoading } = useAuth()

    const sessionKey = isLoading
        ? 'restoring-session'
        : `${currentUser?.id ?? 'guest'}:${currentUser?.role ?? 'guest'}`

    return (
        <DataSessionProvider
            key={sessionKey}
            currentUser={currentUser}
            authLoading={isLoading}
        >
            {children}
        </DataSessionProvider>
    )
}

function DataSessionProvider({
                                 children,
                                 currentUser,
                                 authLoading,
                             }: DataSessionProviderProps) {
    const [menu, setMenu] = useState<MenuItem[]>([])
    const [users, setUsers] = useState<User[]>([])
    const [orders, setOrders] = useState<Order[]>([])
    const [reservations, setReservations] = useState<Reservation[]>([])

    const [loading, setLoading] = useState<DataLoading>({
        menu: true,
        users: currentUser?.role === 'admin',
        orders: currentUser !== null,
        reservations: currentUser !== null,
    })

    const [errors, setErrors] = useState<DataErrors>({
        menu: '',
        users: '',
        orders: '',
        reservations: '',
    })

    const userId = currentUser?.id
    const role = currentUser?.role

    useEffect(() => {
        let cancelled = false

        async function loadMenu() {
            try {
                const data = await menuService.getMenuItems()

                if (!cancelled) {
                    setMenu(data)
                }
            } catch (error) {
                if (!cancelled) {
                    setErrors(previous => ({
                        ...previous,
                        menu: getErrorMessage(error),
                    }))
                }
            } finally {
                if (!cancelled) {
                    setLoading(previous => ({
                        ...previous,
                        menu: false,
                    }))
                }
            }
        }

        async function loadUsers() {
            try {
                const data = await usersService.getAllUsers()

                if (!cancelled) {
                    setUsers(data)
                }
            } catch (error) {
                if (!cancelled) {
                    setErrors(previous => ({
                        ...previous,
                        users: getErrorMessage(error),
                    }))
                }
            } finally {
                if (!cancelled) {
                    setLoading(previous => ({
                        ...previous,
                        users: false,
                    }))
                }
            }
        }

        async function loadOrders() {
            try {
                const data = role === 'admin'
                    ? await ordersService.getAllOrders()
                    : await ordersService.getMyOrders()

                if (!cancelled) {
                    setOrders(data)
                }
            } catch (error) {
                if (!cancelled) {
                    setErrors(previous => ({
                        ...previous,
                        orders: getErrorMessage(error),
                    }))
                }
            } finally {
                if (!cancelled) {
                    setLoading(previous => ({
                        ...previous,
                        orders: false,
                    }))
                }
            }
        }

        async function loadReservations() {
            try {
                const data = role === 'admin'
                    ? await reservationsService.getAllReservations()
                    : await reservationsService.getMyReservations()

                if (!cancelled) {
                    setReservations(data)
                }
            } catch (error) {
                if (!cancelled) {
                    setErrors(previous => ({
                        ...previous,
                        reservations: getErrorMessage(error),
                    }))
                }
            } finally {
                if (!cancelled) {
                    setLoading(previous => ({
                        ...previous,
                        reservations: false,
                    }))
                }
            }
        }

        void loadMenu()

        if (!authLoading && userId) {
            void loadOrders()
            void loadReservations()

            if (role === 'admin') {
                void loadUsers()
            }
        }

        return () => {
            cancelled = true
        }
    }, [authLoading, userId, role])

    async function refreshMenu(): Promise<void> {
        setLoading(previous => ({ ...previous, menu: true }))
        setErrors(previous => ({ ...previous, menu: '' }))

        try {
            setMenu(await menuService.getMenuItems())
        } catch (error) {
            setErrors(previous => ({
                ...previous,
                menu: getErrorMessage(error),
            }))
        } finally {
            setLoading(previous => ({ ...previous, menu: false }))
        }
    }

    async function refreshUsers(): Promise<void> {
        if (role !== 'admin') {
            return
        }

        setLoading(previous => ({ ...previous, users: true }))
        setErrors(previous => ({ ...previous, users: '' }))

        try {
            setUsers(await usersService.getAllUsers())
        } catch (error) {
            setErrors(previous => ({
                ...previous,
                users: getErrorMessage(error),
            }))
        } finally {
            setLoading(previous => ({ ...previous, users: false }))
        }
    }

    async function refreshOrders(): Promise<void> {
        if (!currentUser) {
            return
        }

        setLoading(previous => ({ ...previous, orders: true }))
        setErrors(previous => ({ ...previous, orders: '' }))

        try {
            const data = role === 'admin'
                ? await ordersService.getAllOrders()
                : await ordersService.getMyOrders()

            setOrders(data)
        } catch (error) {
            setErrors(previous => ({
                ...previous,
                orders: getErrorMessage(error),
            }))
        } finally {
            setLoading(previous => ({ ...previous, orders: false }))
        }
    }

    async function refreshReservations(): Promise<void> {
        if (!currentUser) {
            return
        }

        setLoading(previous => ({ ...previous, reservations: true }))
        setErrors(previous => ({ ...previous, reservations: '' }))

        try {
            const data = role === 'admin'
                ? await reservationsService.getAllReservations()
                : await reservationsService.getMyReservations()

            setReservations(data)
        } catch (error) {
            setErrors(previous => ({
                ...previous,
                reservations: getErrorMessage(error),
            }))
        } finally {
            setLoading(previous => ({
                ...previous,
                reservations: false,
            }))
        }
    }


    async function createMenuItem(
        input: MenuItemInput,
    ): Promise<MenuItem> {
        const created = await menuService.createMenuItem(input)

        setMenu(previous => [...previous, created])

        return created
    }

    async function updateMenuItem(
        id: string,
        input: Partial<MenuItemInput>,
    ): Promise<MenuItem> {
        const updated = await menuService.updateMenuItem(id, input)

        setMenu(previous =>
            previous.map(item => item.id === id ? updated : item),
        )

        return updated
    }

    async function deleteMenuItem(id: string): Promise<void> {
        await menuService.deleteMenuItem(id)

        setMenu(previous => previous.filter(item => item.id !== id))
    }

    async function updateCustomer(
        id: string,
        input: CustomerUpdateInput,
    ): Promise<User> {
        const updated = await usersService.updateCustomer(id, input)

        setUsers(previous =>
            previous.map(user => user.id === id ? updated : user),
        )

        return updated
    }

    async function deleteCustomer(id: string): Promise<void> {
        await usersService.deleteCustomer(id)

        setUsers(previous => previous.filter(user => user.id !== id))
    }

    async function updateOrderStatus(
        id: string,
        status: OrderStatus,
    ): Promise<Order> {
        const updated = await ordersService.updateOrderStatus(id, status)

        setOrders(previous =>
            previous.map(order => order.id === id ? updated : order),
        )

        return updated
    }

    async function createReservation(
        input: ReservationInput,
    ): Promise<Reservation> {
        const created = await reservationsService.createReservation(input)

        setReservations(previous => [...previous, created])

        return created
    }

    async function updateReservation(
        id: string,
        input: ReservationInput,
    ): Promise<Reservation> {
        const updated = await reservationsService.updateReservation(id, input)

        setReservations(previous =>
            previous.map(reservation =>
                reservation.id === id ? updated : reservation,
            ),
        )

        return updated
    }

    async function cancelReservation(id: string): Promise<void> {
        await reservationsService.cancelReservation(id)

        setReservations(previous =>
            previous.filter(reservation => reservation.id !== id),
        )
    }

    async function updateReservationStatus(
        id: string,
        status: ReservationStatus,
    ): Promise<Reservation> {
        const updated = await reservationsService.updateReservationStatus(
            id,
            status,
        )

        setReservations(previous =>
            previous.map(reservation =>
                reservation.id === id ? updated : reservation,
            ),
        )

        return updated
    }

    return (
        <DataContext.Provider
            value={{
                menu,
                users,
                orders,
                reservations,
                loading,
                errors,
                refreshMenu,
                refreshUsers,
                refreshOrders,
                refreshReservations,
                createMenuItem,
                updateMenuItem,
                deleteMenuItem,
                updateCustomer,
                deleteCustomer,
                updateOrderStatus,
                createReservation,
                updateReservation,
                cancelReservation,
                updateReservationStatus,
            }}
        >
            {children}
        </DataContext.Provider>
    )
}
