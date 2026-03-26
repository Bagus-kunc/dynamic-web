export const handlePost = async (supabaseClient: any, data: { label: string; path: string; icon: string; sort_order: number }) => {
  const { data: item, error } = await supabaseClient
    .from('sidebar_menus')
    .insert({
      label: data.label,
      path: data.path,
      icon: data.icon,
      sort_order: data.sort_order
    })
    .select()
    
  return { data: item?.[0], error }
}
