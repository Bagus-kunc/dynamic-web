export const handlePut = async (supabaseClient: any, data: { id: string; updates: any }) => {
  const { data: layout, error } = await supabaseClient
    .from('page_layouts')
    .update(data.updates)
    .eq('id', data.id)
    .select()
  return { data: layout?.[0], error }
}
