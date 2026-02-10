export const useYoutube = async (query: string) => {

  return await $fetch(
    `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&key=${'AIzaSyDZcifwnv4iVMETTRo8328RDLmj2OFiFBE'}&type=video`,
    {
      params: {
        part: "snippet",
        q: `${query} travel guide tourism`,
        key: "AIzaSyDZcifwnv4iVMETTRo8328RDLmj2OFiFBE",
        maxResults: 6,
        type: "video"
      }
    }
  )
}
