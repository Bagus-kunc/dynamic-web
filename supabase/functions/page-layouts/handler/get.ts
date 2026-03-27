export const handleGet = async (supabaseClient: any, data: { path?: string }) => {
  if (data.path) {
    const { data: layout, error } = await supabaseClient
      .from('page_layouts')
      .select('*')
      .eq('path', data.path)
      .maybeSingle()
    return { data: layout, error }
  } else {
    const { data: layouts, error } = await supabaseClient
      .from('page_layouts')
      .select('*')
      .order('created_at', { ascending: false })
    return { data: layouts, error }
  }
}
