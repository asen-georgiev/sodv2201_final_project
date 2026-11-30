import api from '@/services/api'
import type { User } from '@/types/user'

export type CustomerUpdateInput = Pick<User, 'name' | 'email'>

export type ProfileUpdateInput = Partial<
    Pick<User, 'name' | 'email' | 'phone'>
>

async function getAllUsers(): Promise<User[]> {
    const response = await api.get<{ users: User[] }>('/users')
    return response.data.users
}

async function getUserById(id: string): Promise<User> {
    const response = await api.get<{ user: User }>(`/users/${id}`)
    return response.data.user
}

async function updateMyProfile(input: ProfileUpdateInput): Promise<User> {
    const response = await api.patch<{ user: User }>('/users/me', input)
    return response.data.user
}

async function updateCustomer(
    id: string,
    input: CustomerUpdateInput,
): Promise<User> {
    const response = await api.patch<{ user: User }>(`/users/${id}`, input)
    return response.data.user
}

async function deleteCustomer(id: string): Promise<void> {
    await api.delete(`/users/${id}`)
}

export default {
    getAllUsers,
    getUserById,
    updateMyProfile,
    updateCustomer,
    deleteCustomer,
}
