import api from '@/services/api'
import type { CartDisplayItem } from '@/types/cart'

interface CartResponse {
    cart: CartDisplayItem[]
}

async function getCart(): Promise<CartDisplayItem[]> {
    const response = await api.get<CartResponse>('/cart')
    return response.data.cart
}

async function addItem(
    menuItemId: string,
    quantity = 1,
): Promise<CartDisplayItem[]> {
    const response = await api.post<CartResponse>('/cart/items', {
        menuItemId,
        quantity,
    })

    return response.data.cart
}

async function updateQuantity(
    menuItemId: string,
    quantity: number,
): Promise<CartDisplayItem[]> {
    const response = await api.patch<CartResponse>(
        `/cart/items/${menuItemId}`,
        { quantity },
    )

    return response.data.cart
}

async function removeItem(menuItemId: string): Promise<CartDisplayItem[]> {
    const response = await api.delete<CartResponse>(
        `/cart/items/${menuItemId}`,
    )

    return response.data.cart
}

async function clearCart(): Promise<CartDisplayItem[]> {
    const response = await api.delete<CartResponse>('/cart')
    return response.data.cart
}

export default {
    getCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
}
