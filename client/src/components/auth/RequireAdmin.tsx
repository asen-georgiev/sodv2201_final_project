import { Navigate, Outlet } from 'react-router-dom'
import useAuth from '@/hooks/useAuth'

export default function RequireAdmin() {
    const { currentUser, isLoading } = useAuth()

    if (isLoading) {
        return (
            <p className="py-12 text-center text-stone-500">
                Loading…
            </p>
        )
    }

    if (!currentUser) {
        return <Navigate to="/login" replace />
    }

    if (currentUser.role !== 'admin') {
        return <Navigate to="/account" replace />
    }

    return <Outlet />
}
