import { createContext } from 'react'
import type { CartDisplayItem } from '@/types/cart'
import type { Order } from '@/types/order'
import type { CreateOrderInput } from '@/services/ordersService'

interface CartContextValue {
    cart: CartDisplayItem[]
    isLoading: boolean
    isUpdating: boolean
    error: string

    refreshCart: () => Promise<void>
    addItem: (menuItemId: string) => Promise<void>
    updateQuantity: (
        menuItemId: string,
        quantity: number,
    ) => Promise<void>
    removeItem: (menuItemId: string) => Promise<void>
    clearCart: () => Promise<void>
    checkout: (input: CreateOrderInput) => Promise<Order>
}

export const CartContext = createContext<CartContextValue | undefined>(
    undefined,
)
