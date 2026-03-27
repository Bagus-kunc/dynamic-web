import { defineStore } from 'pinia'

import type { Database } from '~/types/database.types'

export const useAppStore = defineStore('app', () => {
  const supabase = useSupabaseClient<Database>()
  const isEditMode = ref(false)
  const lastAction = ref<'finish' | 'cancel' | null>(null)
  const shapes = ref<any[]>([])
  const theme = ref({
    sidebarBg: '#fdfaf3',
    sidebarText: '#2c2c2c',
    sidebarHoverBg: 'rgba(0,0,0,0.05)',
    sidebarHoverText: '#000000',
    canvasBg: '#fdfaf3',
    canvasText: '#2c2c2c',
    strokeColor: '#2c2c2c'
  })

  // Theme Persistence
  const fetchTheme = async () => {
    const { data, error } = await supabase
      .from('app_settings')
      .select('data')
      .eq('id', 'theme')
      .single()
    
    if (!error && data?.data) {
      theme.value = { ...theme.value, ...(data.data as any) }
    }
  }

  const saveTheme = async () => {
    try {
      await supabase
        .from('app_settings')
        .upsert({ id: 'theme', data: JSON.parse(JSON.stringify(theme.value)) })
    } catch (err) {
      console.error('Error saving theme:', err)
    }
  }

  // Sketches Persistence
  const fetchSketches = async () => {
    const { data, error } = await supabase
      .from('sketches')
      .select('shapes')
      .eq('id', 'global')
      .single()
    
    if (!error && data?.shapes) {
      shapes.value = (data.shapes as any[]) || []
    }
  }

  const saveSketches = async () => {
    await supabase
      .from('sketches')
      .upsert({ id: 'global', shapes: shapes.value, updated_at: new Date().toISOString() })
  }

  const startEdit = () => {
    lastAction.value = null
    isEditMode.value = true
  }

  const finishEdit = async () => {
    lastAction.value = 'finish'
    isEditMode.value = false
    await saveTheme()
    await saveSketches()
  }

  const cancelEdit = () => {
    lastAction.value = 'cancel'
    isEditMode.value = false
  }

  return {
    isEditMode,
    lastAction,
    shapes,
    theme,
    fetchTheme,
    fetchSketches,
    saveTheme,
    startEdit,
    finishEdit,
    cancelEdit
  }
})
