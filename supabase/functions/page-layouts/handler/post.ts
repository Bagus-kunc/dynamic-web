export const handlePost = async (supabaseClient: any, data: any) => {
  const { data: layout, error } = await supabaseClient
    .from('page_layouts')
    .insert(data)
    .select()
  return { data: layout?.[0], error }
}
