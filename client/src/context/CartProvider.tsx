import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { isAxiosError } from 'axios'

import { CartContext } from './CartContext'
import useAuth from '@/hooks/useAuth'
import useData from '@/hooks/useData'

import cartService from '@/services/cartService'
import ordersService from '@/services/ordersService'

import type { CartDisplayItem } from '@/types/cart'
import type { Order } from '@/types/order'
import type { CreateOrderInput } from '@/services/ordersService'

interface CartProviderProps {
    children: ReactNode
}

function getErrorMessage(error: unknown): string {
    if (isAxiosError<{ message?: string }>(error)) {
        return (
            error.response?.data?.message ??
            'Unable to contact the server. Please try again.'
        )
    }

    if (error instanceof Error) {
        return error.message
    }

    return 'An unexpected error occurred. Please try again.'
}

export default function CartProvider({ children }: CartProviderProps) {
    const { currentUser } = useAuth()
    const { refreshOrders } = useData()

    const customerId = currentUser?.role === 'customer'
        ? currentUser.id
        : null

    const [cart, setCart] = useState<CartDisplayItem[]>([])
    const [isLoading, setIsLoading] = useState(customerId !== null)
    const [isUpdating, setIsUpdating] = useState(false)
    const [error, setError] = useState('')

    const requestInProgress = useRef(false)

    useEffect(() => {
        let cancelled = false

        if (!customerId) {
            return
        }

        async function loadCart() {
            try {
                const data = await cartService.getCart()

                if (!cancelled) {
                    setCart(data)
                }
            } catch (error) {
                if (!cancelled) {
                    setError(getErrorMessage(error))
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false)
                }
            }
        }

        void loadCart()

        return () => {
            cancelled = true
        }
    }, [customerId])

    async function runAction<T>(
        action: () => Promise<T>,
    ): Promise<T> {
        if (!customerId) {
            throw new Error('Sign in as a customer to use the cart.')
        }

        if (isLoading || requestInProgress.current) {
            throw new Error('Please wait for the current cart request.')
        }

        requestInProgress.current = true
        setIsUpdating(true)
        setError('')

        try {
            return await action()
        } catch (error) {
            const message = getErrorMessage(error)
            setError(message)
            throw new Error(message, { cause: error })
        } finally {
            requestInProgress.current = false
            setIsUpdating(false)
        }
    }

    async function refreshCart(): Promise<void> {
        await runAction(async () => {
            const data = await cartService.getCart()
            setCart(data)
        })
    }

    async function addItem(menuItemId: string): Promise<void> {
        await runAction(async () => {
            const data = await cartService.addItem(menuItemId)
            setCart(data)
        })
    }

    async function updateQuantity(
        menuItemId: string,
        quantity: number,
    ): Promise<void> {
        await runAction(async () => {
            const data = await cartService.updateQuantity(
                menuItemId,
                quantity,
            )

            setCart(data)
        })
    }

    async function removeItem(menuItemId: string): Promise<void> {
        await runAction(async () => {
            const data = await cartService.removeItem(menuItemId)
            setCart(data)
        })
    }

    async function clearCart(): Promise<void> {
        await runAction(async () => {
            const data = await cartService.clearCart()
            setCart(data)
        })
    }

    async function checkout(input: CreateOrderInput): Promise<Order> {
        return runAction(async () => {
            const order = await ordersService.createOrder(input)

            setCart([])

            await refreshOrders()

            return order
        })
    }

    return (
        <CartContext.Provider
            value={{
                cart,
                isLoading,
                isUpdating,
                error,
                refreshCart,
                addItem,
                updateQuantity,
                removeItem,
                clearCart,
                checkout,
            }}
        >
            {children}
        </CartContext.Provider>
    )
}
