import api from '@/services/api'
import type { MenuItem } from '@/types/menu'

export type MenuItemInput = Omit<MenuItem, 'id'>

async function getMenuItems(): Promise<MenuItem[]> {
    const response = await api.get<{ menuItems: MenuItem[] }>('/menu')
    return response.data.menuItems
}

async function getMenuItemById(id: string): Promise<MenuItem> {
    const response = await api.get<{ menuItem: MenuItem }>(`/menu/${id}`)
    return response.data.menuItem
}

async function createMenuItem(input: MenuItemInput): Promise<MenuItem> {
    const response = await api.post<{ menuItem: MenuItem }>('/menu', input)
    return response.data.menuItem
}

async function updateMenuItem(
    id: string,
    input: Partial<MenuItemInput>,
): Promise<MenuItem> {
    const response = await api.patch<{ menuItem: MenuItem }>(
        `/menu/${id}`,
        input,
    )

    return response.data.menuItem
}

async function deleteMenuItem(id: string): Promise<void> {
    await api.delete(`/menu/${id}`)
}

export default {
    getMenuItems,
    getMenuItemById,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
}
