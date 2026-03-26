import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Database } from '~/types/database.types'

export type MenuItem = Database['public']['Tables']['sidebar_menus']['Row']

export const useMenuStore = defineStore('menu', () => {
  const supabase = useSupabaseClient<Database>()
  const items = ref<MenuItem[]>([])
  const isEditMode = ref(false)
  const isLoading = ref(false)

  // Upload icon
  async function uploadIcon(file: File) {
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `${fileName}`

    const { data, error } = await supabase.storage
      .from('icons')
      .upload(filePath, file)

    if (error) {
      console.error('Error uploading icon:', error)
      return null
    }

    const { data: urlData } = supabase.storage
      .from('icons')
      .getPublicUrl(filePath)

    return urlData.publicUrl
  }

  // Fetch menus
  async function fetchMenus() {
    isLoading.value = true
    const { data, error } = await supabase.functions.invoke('menus', {
      body: { action: 'fetch' }
    })

    if (error) {
      console.error('Error fetching menus:', error)
    } else {
      items.value = (data as MenuItem[]) || []
    }
    isLoading.value = false
  }

  // Add menu
  async function addMenu(label: string, icon = 'LayoutDashboard') {
    const nextOrder = items.value.length > 0 
      ? Math.max(...items.value.map(i => i.sort_order)) + 1 
      : 0

    // Auto-generate path from label: "User Settings" -> "/user-settings"
    const path = '/' + label
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')

    const { data, error } = await supabase.functions.invoke('menus', {
      body: { action: 'add', label, path, icon, sort_order: nextOrder }
    })

    if (error) {
      console.error('Error adding menu:', error)
    } else if (data) {
      items.value.push(data as MenuItem)
    }
  }

  // Update menu
  async function updateMenu(id: string, updates: Partial<MenuItem>) {
    const { data, error } = await supabase.functions.invoke('menus', {
      body: { action: 'update', id, updates }
    })

    if (error) {
      console.error('Error updating menu:', error)
    } else {
      const index = items.value.findIndex(i => i.id === id)
      if (index !== -1 && data) {
        items.value[index] = data as MenuItem
      }
    }
  }

  // Delete menu
  async function deleteMenu(id: string) {
    const { error } = await supabase.functions.invoke('menus', {
      body: { action: 'delete', id }
    })

    if (error) {
      console.error('Error deleting menu:', error)
    } else {
      items.value = items.value.filter(i => i.id !== id)
    }
  }

  // Reorder
  async function reorderMenus(newItems: MenuItem[]) {
    // Optimistic update
    const oldItems = [...items.value]
    items.value = newItems
    
    const updates = newItems.map((item, index) => ({
      id: item.id,
      label: item.label,
      path: item.path,
      icon: item.icon,
      sort_order: index
    }))

    const { error } = await supabase.functions.invoke('menus', {
      body: { action: 'reorder', items: updates }
    })

    if (error) {
      console.error('Error reordering menus:', error)
      items.value = oldItems // Revert on error
    } else {
      // Sync sort orders in local state
      items.value.forEach((item, index) => {
        item.sort_order = index
      })
    }
  }

  // Subscribe to changes
  function subscribeToChanges() {
    const channel = supabase
      .channel('public:sidebar_menus')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sidebar_menus' }, () => {
        fetchMenus()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  return {
    items,
    isEditMode,
    isLoading,
    uploadIcon,
    fetchMenus,
    addMenu,
    updateMenu,
    deleteMenu,
    reorderMenus,
    subscribeToChanges
  }
})
