import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { isAxiosError } from 'axios'
import usersService from '@/services/userService'
import type { ProfileUpdateInput } from '@/services/userService'
import { AuthContext } from './AuthContext'
import authService from '@/services/authService'

import type {
    LoginInput,
    RegisterInput,
    RegisterResult,
    User,
} from '@/types/user'

interface AuthProviderProps {
    children: ReactNode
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

export default function AuthProvider({ children }: AuthProviderProps) {
    const [currentUser, setCurrentUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [authError, setAuthError] = useState('')

    useEffect(() => {
        let cancelled = false

        async function restoreSession() {
            try {
                const user = await authService.getCurrentUser()

                if (!cancelled) {
                    setCurrentUser(user)
                }
            } catch (error) {
                if (!cancelled) {
                    if (
                        !isAxiosError(error) ||
                        error.response?.status !== 401
                    ) {
                        setAuthError(getErrorMessage(error))
                    }
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false)
                }
            }
        }

        void restoreSession()

        return () => {
            cancelled = true
        }
    }, [])

    async function login(input: LoginInput): Promise<User | null> {
        setAuthError('')

        try {
            const user = await authService.login(input)

            setCurrentUser(user)
            return user
        } catch (error) {
            const message = getErrorMessage(error)
            setAuthError(message)

            if (isAxiosError(error) && error.response?.status === 401) {
                return null
            }

            throw new Error(message, { cause: error })
        }
    }

    async function register(
        input: RegisterInput,
    ): Promise<RegisterResult> {
        setAuthError('')

        try {
            const user = await authService.register(input)
            setCurrentUser(user)

            return {
                success: true,
                user,
            }
        } catch (error) {
            const message = getErrorMessage(error)
            setAuthError(message)

            return {
                success: false,
                error: message,
            }
        }
    }

    async function logout(): Promise<void> {
        setAuthError('')

        try {
            await authService.logout()
            setCurrentUser(null)
        } catch (error) {
            const message = getErrorMessage(error)
            setAuthError(message)
            throw new Error(message, { cause: error })
        }
    }

    async function updateMyProfile(input: ProfileUpdateInput): Promise<User> {
        setAuthError('')

        try {
            const updatedUser = await usersService.updateMyProfile(input)

            setCurrentUser(updatedUser)

            return updatedUser
        } catch (error) {
            const message = getErrorMessage(error)
            setAuthError(message)

            throw new Error(message, { cause: error })
        }
    }

    return (
        <AuthContext.Provider
            value={{
                currentUser,
                isLoading,
                authError,
                login,
                logout,
                register,
                updateMyProfile,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}
