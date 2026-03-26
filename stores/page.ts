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
    // Normalize path (ensure leading slash, remove trailing)
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    const finalPath = normalizedPath === '' ? '/' : normalizedPath

    const { data, error } = await supabase
      .from('page_layouts')
      .select('*')
      .eq('path', finalPath)
      .single()

    if (error) {
      console.warn(`No layout found for path ${finalPath}:`, error.message)
      currentLayout.value = null
    } else {
      currentLayout.value = data as PageLayout
    }
    isLoading.value = false
  }

  return {
    currentLayout,
    isLoading,
    fetchLayout
  }
})
