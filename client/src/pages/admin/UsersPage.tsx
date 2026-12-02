import { useState } from 'react'
import { isAxiosError } from 'axios'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminStats from '@/components/admin/AdminStats'
import AdminFilters from '@/components/admin/AdminFilters'
import useData from '@/hooks/useData'
import UsersTable from '@/components/admin/UsersTable'
import type { User } from '@/types/user'
import EditUserDialog from '@/components/admin/EditUserDialog'
import ConfirmDeleteDialog from '@/components/admin/ConfirmDeleteDialog'

const roleOptions = [
    { label: 'All roles', value: 'all' },
    { label: 'Customers', value: 'customer' },
    { label: 'Administrators', value: 'admin' },
]

function getErrorMessage(error: unknown): string {
    if (isAxiosError<{ message?: string }>(error)) {
        return (
            error.response?.data?.message ??
            'Unable to contact the server. Please try again.'
        )
    }

    return 'An unexpected error occurred. Please try again.'
}

export function UsersPage() {
    const { users, orders, loading, errors, updateCustomer, deleteCustomer } = useData()
    const [search, setSearch] = useState('')
    const [role, setRole] = useState('all')
    const [editingUser, setEditingUser] = useState<User | null>(null)
    const [deletingUser, setDeletingUser] = useState<User | null>(null)

    const stats = [
        {
            label: 'Customers',
            value: users.filter(user => user.role === 'customer').length,
        },
        {
            label: 'Administrators',
            value: users.filter(user => user.role === 'admin').length,
        },
        {
            label: 'Total accounts',
            value: users.length,
        },
    ]

    const searchTerm = search.trim().toLowerCase()

    const filteredUsers = users.filter(user => {
        const matchesSearch =
            user.name.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm)

        const matchesRole =
            role === 'all' || user.role === role

        return matchesSearch && matchesRole
    })

    function handleEdit(user: User) {
        if (user.role === 'admin') {
            return
        }
        setEditingUser(user)
    }

    async function handleEditSave(
        id: string,
        name: string,
        email: string,
    ): Promise<string | null> {
        const existingUser = users.find(user => user.id === id)

        if (!existingUser || existingUser.role !== 'customer') {
            return 'This customer account cannot be edited.'
        }

        const emailExists = users.some(
            user =>
                user.id !== id &&
                user.email.trim().toLowerCase() === email,
        )

        if (emailExists) {
            return 'An account with this email already exists.'
        }

        try {
            await updateCustomer(id, { name, email })
            setEditingUser(null)
            return null
        } catch (error) {
            return getErrorMessage(error)
        }
    }

    function handleDelete(user: User) {
        if (user.role === 'admin') {
            return
        }

        setDeletingUser(user)
    }

    async function handleDeleteConfirm(id: string): Promise<string | null> {
        try {
            await deleteCustomer(id)
            setDeletingUser(null)
            return null
        } catch (error) {
            return getErrorMessage(error)
        }
    }

    return (
        <>
            <AdminPageHeader
                title="Users"
                description="Manage customer accounts and view account roles."
            />

            {errors.users && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTitle>Could not load users</AlertTitle>
                    <AlertDescription>{errors.users}</AlertDescription>
                </Alert>
            )}

            {errors.orders && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTitle>Could not load customer order counts</AlertTitle>
                    <AlertDescription>{errors.orders}</AlertDescription>
                </Alert>
            )}

            <AdminStats items={stats} />

            <AdminFilters
                search={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search name or email…"
                filter={role}
                onFilterChange={setRole}
                filterLabel="Filter by user role"
                filterOptions={roleOptions}
                resultCount={filteredUsers.length}
            />

            {loading.users || loading.orders ? (
                <p className="py-12 text-center text-stone-500">
                    Loading users and their orders…
                </p>
            ) : errors.users || errors.orders ? null : (
                <UsersTable
                    users={filteredUsers}
                    orders={orders}
                    totalUsers={users.length}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            )}

            {editingUser && (
                <EditUserDialog
                    key={editingUser.id}
                    user={editingUser}
                    onClose={() => setEditingUser(null)}
                    onSave={handleEditSave}
                />
            )}

            {deletingUser && (
                <ConfirmDeleteDialog
                    title="Delete customer?"
                    description={`${deletingUser.name}'s account will be deleted.`}
                    onClose={() => setDeletingUser(null)}
                    onConfirm={() => handleDeleteConfirm(deletingUser.id)}
                />
            )}
        </>
    )
}
