import { createContext } from 'react'
import type { ProfileUpdateInput } from '@/services/userService'
import type {
    LoginInput,
    RegisterInput,
    RegisterResult,
    User,
} from '@/types/user'

interface AuthContextValue {
    currentUser: User | null
    isLoading: boolean
    authError: string
    login: (input: LoginInput) => Promise<User | null>
    logout: () => Promise<void>
    register: (input: RegisterInput) => Promise<RegisterResult>
    updateMyProfile: (input: ProfileUpdateInput) => Promise<User>
}

export const AuthContext = createContext<AuthContextValue | undefined>(
    undefined,
)
