import api from '@/services/api'
import type { Order, OrderStatus } from '@/types/order'

export type CreateOrderInput = Pick<
    Order,
    'fulfillmentType' | 'deliveryAddress' | 'notes'
>

async function createOrder(input: CreateOrderInput): Promise<Order> {
    const response = await api.post<{ order: Order }>('/orders', input)
    return response.data.order
}

async function getMyOrders(): Promise<Order[]> {
    const response = await api.get<{ orders: Order[] }>('/orders/me')
    return response.data.orders
}

async function getAllOrders(): Promise<Order[]> {
    const response = await api.get<{ orders: Order[] }>('/orders')
    return response.data.orders
}

async function getOrderById(id: string): Promise<Order> {
    const response = await api.get<{ order: Order }>(`/orders/${id}`)
    return response.data.order
}

async function updateOrderStatus(
    id: string,
    status: OrderStatus,
): Promise<Order> {
    const response = await api.patch<{ order: Order }>(
        `/orders/${id}/status`,
        { status },
    )

    return response.data.order
}

export default {
    createOrder,
    getMyOrders,
    getAllOrders,
    getOrderById,
    updateOrderStatus,
}
