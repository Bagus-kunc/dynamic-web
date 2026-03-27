import { defineStore } from 'pinia'

export interface PageLayout {
  id: string
  path: string
  title: string
  description: string
  blocks: any[]
}

export const usePageStore = defineStore('page', () => {
  const supabase = useSupabaseClient()
  const currentLayout = ref<PageLayout | null>(null)
  const isLoading = ref(false)

  async function fetchLayout(path: string) {
    isLoading.value = true
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    
    const { data, error } = await supabase.functions.invoke('page-layouts', {
      body: { action: 'fetch', path: normalizedPath }
    })

    if (error) {
      console.warn(`No layout found for path ${normalizedPath}:`, error.message)
      currentLayout.value = null
    } else {
      currentLayout.value = data as PageLayout
    }
    isLoading.value = false
  }

  async function saveLayout(id: string, updates: Partial<PageLayout>) {
    const { data, error } = await supabase.functions.invoke('page-layouts', {
      body: { action: 'update', id, updates }
    })

    if (error) {
      console.error('Error saving layout:', error)
    } else if (data) {
      currentLayout.value = data as PageLayout
    }
  }

  return {
    currentLayout,
    isLoading,
    fetchLayout,
    saveLayout
  }
})
