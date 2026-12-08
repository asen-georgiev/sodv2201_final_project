import {useState} from 'react'
import {NavLink, useNavigate} from 'react-router-dom'
import {isAxiosError} from 'axios'
import UserPageHeader from '@/components/UserPageHeader'
import AccountSidebar from '@/components/account/AccountSidebar'
import type {AccountTab} from '@/components/account/AccountSidebar'
import AccountOrders from '@/components/account/AccountOrders'
import AccountReservations from '@/components/account/AccountReservations'
import AccountDetailsForm from '@/components/account/AccountDetailsForm'
import type {AccountDetailsInput} from '@/components/account/AccountDetailsForm'
import EditReservationDialog from '@/components/account/EditReservationDialog'
import CancelReservationDialog from '@/components/account/CancelReservationDialog'
import useAuth from '@/hooks/useAuth'
import useData from '@/hooks/useData'
import type {Reservation} from '@/types/reservation'
import {Alert, AlertDescription, AlertTitle} from '@/components/ui/alert'

function getErrorMessage(error: unknown): string {
    if (isAxiosError<{ message?: string }>(error)) {
        return (
            error.response?.data?.message ??
            'Unable to contact the server. Please try again.'
        )
    }

    return 'An unexpected error occurred. Please try again.'
}

export default function AccountPage() {
    const {currentUser, isLoading, logout, updateMyProfile} = useAuth()
    const {orders, reservations, loading, errors, cancelReservation,updateReservation} = useData()
    const navigate = useNavigate()
    const [activeTab, setActiveTab] = useState<AccountTab>('orders')
    const [editingReservation, setEditingReservation] = useState<Reservation | null>(null)
    const [cancellingReservation, setCancellingReservation] = useState<Reservation | null>(null)
    const [signOutError, setSignOutError] = useState('')

    async function handleSignOut() {
        setSignOutError('')

        try {
            await logout()
            navigate('/login', {replace: true})
        } catch (error) {
            setSignOutError(
                error instanceof Error ? error.message : 'Could not sign out.',
            )
        }
    }

    async function handleCancelReservation(id: string): Promise<string | null> {
        try {
            await cancelReservation(id)
            setCancellingReservation(null)
            return null
        } catch (error) {
            return getErrorMessage(error)
        }
    }

    async function handleSaveDetails(input: AccountDetailsInput): Promise<string | null> {
        const name = input.name.trim()
        const email = input.email.trim().toLowerCase()

        if (!name || !email) {
            return 'Enter your name and email address.'
        }

        try {
            await updateMyProfile({name, email, phone: input.phone.trim()})
            return null
        } catch (error) {
            return error instanceof Error
                ? error.message
                : 'Could not save your details.'
        }
    }

    if (isLoading) {
        return (
            <div className="py-10">
                <p className="py-8 text-center text-stone-600">
                    Loading your account…
                </p>
            </div>
        )
    }

    if (!currentUser) {
        return (
            <div className="py-10">
                <UserPageHeader
                    eyebrow="Your table & thyme"
                    title="You are not signed in."
                    description="Sign in to see your orders, reservations, and account details."
                />

                <NavLink
                    to="/login"
                    className="inline-flex items-center justify-center rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700"
                >
                    Sign in
                </NavLink>
            </div>
        )
    }

    const firstName = currentUser.name.split(' ')[0]

    const userOrders = orders
        .filter(order => order.userId === currentUser.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const userReservations = reservations
        .filter(reservation => reservation.userId === currentUser.id)
        .sort((a, b) => b.date.localeCompare(a.date))

    return (
        <div className="py-10">
            <UserPageHeader
                eyebrow="Your table & thyme"
                title={`Hello, ${firstName}.`}
                description="Your submitted orders, reservations, and account details in one place."
            />

            {signOutError && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTitle>Could not sign out</AlertTitle>
                    <AlertDescription>{signOutError}</AlertDescription>
                </Alert>
            )}

            <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[215px_minmax(0,1fr)] md:gap-8">
                <AccountSidebar
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    onSignOut={handleSignOut}
                />

                <div>
                    {activeTab === 'orders' && (
                        loading.orders ? (
                            <p className="py-8 text-center text-stone-600">
                                Loading your orders…
                            </p>
                        ) : errors.orders ? (
                            <Alert variant="destructive">
                                <AlertTitle>Could not load your orders</AlertTitle>
                                <AlertDescription>{errors.orders}</AlertDescription>
                            </Alert>
                        ) : (
                            <AccountOrders orders={userOrders}/>
                        )
                    )}

                    {activeTab === 'reservations' && (
                        loading.reservations ? (
                            <p className="py-8 text-center text-stone-600">
                                Loading your reservations…
                            </p>
                        ) : errors.reservations ? (
                            <Alert variant="destructive">
                                <AlertTitle>Could not load your reservations</AlertTitle>
                                <AlertDescription>{errors.reservations}</AlertDescription>
                            </Alert>
                        ) : (
                            <AccountReservations
                                reservations={userReservations}
                                onEdit={setEditingReservation}
                                onCancel={setCancellingReservation}
                            />
                        )
                    )}

                    {activeTab === 'details' && (
                        <AccountDetailsForm
                            user={currentUser}
                            onSave={handleSaveDetails}
                        />
                    )}
                </div>
            </div>

            {editingReservation && (
                <EditReservationDialog
                    key={editingReservation.id}
                    reservation={editingReservation}
                    currentUser={currentUser}
                    updateReservation={updateReservation}
                    onClose={() => setEditingReservation(null)}
                />
            )}

            {cancellingReservation && (
                <CancelReservationDialog
                    reservation={cancellingReservation}
                    onConfirm={handleCancelReservation}
                    onClose={() => setCancellingReservation(null)}
                />
            )}
        </div>
    )
}
