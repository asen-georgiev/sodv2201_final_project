import {useState} from 'react'
import {Plus} from 'lucide-react'
import {isAxiosError} from 'axios'
import {Button} from '@/components/ui/button'
import {Alert, AlertDescription, AlertTitle} from '@/components/ui/alert'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminStats from '@/components/admin/AdminStats'
import useData from '@/hooks/useData'
import {MENU_CATEGORIES, type MenuItem} from '@/types/menu'
import MenuItemsTable from '@/components/admin/MenuItemsTable'
import AdminFilters from '@/components/admin/AdminFilters'
import MenuItemDialog from '@/components/admin/MenuItemDialog'
import type {MenuItemFormData} from '@/components/admin/MenuItemDialog'
import ConfirmDeleteDialog from '@/components/admin/ConfirmDeleteDialog'

const categoryOptions = [
    {label: 'All categories', value: 'all'},
    ...MENU_CATEGORIES.map(category => ({
        label: category.charAt(0).toUpperCase() + category.slice(1),
        value: category,
    })),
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

export function MenuItemsPage() {
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
    const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null)
    const [actionError, setActionError] = useState('')
    const {
        menu,
        loading,
        errors,
        createMenuItem,
        updateMenuItem,
        deleteMenuItem,
    } = useData()
    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('all')
    const searchTerm = search.trim().toLowerCase()

    const filteredMenu = menu.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm)
        const matchesCategory =
            category === 'all' || item.category === category

        return matchesSearch && matchesCategory
    })

    const stats = [
        {
            label: 'Menu items',
            value: menu.length,
        },
        {
            label: 'Available today',
            value: menu.filter(item => item.isAvailable).length,
        },
        {
            label: 'Categories',
            value: MENU_CATEGORIES.length,
        },
    ]

    function handleAdd() {
        setEditingItem(null)
        setIsDialogOpen(true)
    }

    function handleEdit(item: MenuItem) {
        setEditingItem(item)
        setIsDialogOpen(true)
    }

    function handleDialogClose() {
        setIsDialogOpen(false)
        setEditingItem(null)
    }

    async function handleMenuItemSave(
        data: MenuItemFormData,
    ): Promise<string | null> {
        try {
            if (editingItem) {
                await updateMenuItem(editingItem.id, data)
            } else {
                await createMenuItem(data)
            }

            handleDialogClose()
            return null
        } catch (error) {
            return getErrorMessage(error)
        }
    }

    function handleDelete(item: MenuItem) {
        setDeletingItem(item)
    }

    async function handleDeleteConfirm(id: string): Promise<string | null> {
        try {
            await deleteMenuItem(id)
            setDeletingItem(null)
            return null
        } catch (error) {
            return getErrorMessage(error)
        }
    }

    async function handleAvailabilityChange(id: string, isAvailable: boolean) {
        setActionError('')

        try {
            await updateMenuItem(id, {isAvailable})
        } catch (error) {
            setActionError(getErrorMessage(error))
        }
    }


    return (
        <>
            <AdminPageHeader
                title="Menu items"
                description="Keep the menu fresh. Manage dishes, prices, and availability."
                action={
                    <Button
                        onClick={handleAdd}
                        className="bg-orange-600 text-white hover:bg-orange-700 p-5"
                    >
                        <Plus/>
                        Add menu item
                    </Button>
                }
            />

            {errors.menu && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTitle>Could not load menu items</AlertTitle>
                    <AlertDescription>{errors.menu}</AlertDescription>
                </Alert>
            )}

            {actionError && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTitle>Could not update the menu item</AlertTitle>
                    <AlertDescription>{actionError}</AlertDescription>
                </Alert>
            )}

            <AdminStats items={stats}/>

            <AdminFilters
                search={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search menu items…"
                filter={category}
                onFilterChange={setCategory}
                filterLabel="Filter by category"
                filterOptions={categoryOptions}
                resultCount={filteredMenu.length}
            />

            {loading.menu ? (
                <p className="py-12 text-center text-stone-500">
                    Loading menu items…
                </p>
            ) : (
                <MenuItemsTable
                    items={filteredMenu}
                    totalItems={menu.length}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onAvailabilityChange={handleAvailabilityChange}
                />
            )}

            {isDialogOpen && (
                <MenuItemDialog
                    key={editingItem?.id ?? 'new'}
                    item={editingItem ?? undefined}
                    onClose={handleDialogClose}
                    onSave={handleMenuItemSave}
                />
            )}

            {deletingItem && (
                <ConfirmDeleteDialog
                    title="Delete menu item?"
                    description={`${deletingItem.name} will be removed from the menu.`}
                    onClose={() => setDeletingItem(null)}
                    onConfirm={() => handleDeleteConfirm(deletingItem.id)}
                />
            )}
        </>
    )
}
