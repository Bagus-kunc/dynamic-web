export const handleGet = async (supabaseClient: { from: (arg0: string) => any }) => {
  const { data, error } = await supabaseClient
    .from('sidebar_menus')
    .select('*')
    .order('sort_order', { ascending: true })
    
  return { data, error }
}
