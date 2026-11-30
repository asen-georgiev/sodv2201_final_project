import { createContext } from 'react'

import type { MenuItem } from '@/types/menu'
import type { User } from '@/types/user'
import type { Order, OrderStatus } from '@/types/order'
import type {
    Reservation,
    ReservationStatus,
} from '@/types/reservation'

import type { MenuItemInput } from '@/services/menuService'
import type { CustomerUpdateInput } from '@/services/userService'
import type { ReservationInput } from '@/services/reservationsService'

export interface DataLoading {
    menu: boolean
    users: boolean
    orders: boolean
    reservations: boolean
}

export interface DataErrors {
    menu: string
    users: string
    orders: string
    reservations: string
}

interface DataContextValue {
    menu: MenuItem[]
    users: User[]
    orders: Order[]
    reservations: Reservation[]

    loading: DataLoading
    errors: DataErrors

    refreshMenu: () => Promise<void>
    refreshUsers: () => Promise<void>
    refreshOrders: () => Promise<void>
    refreshReservations: () => Promise<void>

    createMenuItem: (input: MenuItemInput) => Promise<MenuItem>
    updateMenuItem: (
        id: string,
        input: Partial<MenuItemInput>,
    ) => Promise<MenuItem>
    deleteMenuItem: (id: string) => Promise<void>

    updateCustomer: (
        id: string,
        input: CustomerUpdateInput,
    ) => Promise<User>
    deleteCustomer: (id: string) => Promise<void>

    updateOrderStatus: (
        id: string,
        status: OrderStatus,
    ) => Promise<Order>

    createReservation: (
        input: ReservationInput,
    ) => Promise<Reservation>
    updateReservation: (
        id: string,
        input: ReservationInput,
    ) => Promise<Reservation>
    cancelReservation: (id: string) => Promise<void>
    updateReservationStatus: (
        id: string,
        status: ReservationStatus,
    ) => Promise<Reservation>
}

export const DataContext = createContext<DataContextValue | undefined>(
    undefined,
)
