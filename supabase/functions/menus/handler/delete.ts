export const handleDelete = async (supabaseClient: any, data: { id: string }) => {
  const { error } = await supabaseClient
    .from('sidebar_menus')
    .delete()
    .eq('id', data.id)
    
  return { data: { success: true }, error }
}
