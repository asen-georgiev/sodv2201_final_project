import api from '@/services/api'
import type { LoginInput, RegisterInput, User } from '@/types/user'

interface AuthResponse {
    user: User
}

async function login(input: LoginInput): Promise<User> {
    const response = await api.post<AuthResponse>('/auth/login', input)
    return response.data.user
}

async function register(input: RegisterInput): Promise<User> {
    const response = await api.post<AuthResponse>('/auth/register', input)
    return response.data.user
}

async function logout(): Promise<void> {
    await api.post('/auth/logout')
}

async function getCurrentUser(): Promise<User> {
    const response = await api.get<AuthResponse>('/auth/me')
    return response.data.user
}

export default {
    login,
    register,
    logout,
    getCurrentUser,
}
