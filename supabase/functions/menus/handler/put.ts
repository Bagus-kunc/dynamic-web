export const handlePut = async (supabaseClient: any, action: string, data: { id?: string; updates?: any; items?: any[] }) => {
  if (action === 'update') {
    const { data: item, error } = await supabaseClient
      .from('sidebar_menus')
      .update(data.updates)
      .eq('id', data.id)
      .select()
    return { data: item?.[0], error }
  } else if (action === 'reorder') {
    const { error } = await supabaseClient
      .from('sidebar_menus')
      .upsert(data.items)
    return { data: { success: true }, error }
  }
  
  return { data: null, error: new Error(`Unknown PUT action: ${action}`) }
}
