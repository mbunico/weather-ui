export const useRecords = () => {
  const config = useRuntimeConfig()
  const base = config.public.API_BASE

  const getRecords = () => $fetch(`${base}/records`)
  const deleteRecord = (id: number) =>
    $fetch(`${base}/records/${id}`, { method: "DELETE" })

  return { getRecords, deleteRecord }
}
