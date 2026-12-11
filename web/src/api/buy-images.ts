import api from "../lib/api";

export async function useBuyImages(dataImages) {
  try {
    const result = await api.post("/buyImages/folderId/1N-Od6qPWN8zcokyZK2ohz_-Kp_ueNuI3?hl=pt-br", {
      dataImages,
      userId: "63f2280d-2eb8-4395-93e2-fe00df07dde9",
      eventId: "ae1c1da3-9f33-473b-babc-eaabd90ec361"
    });
   
    return result.data;
  } catch (error) {
    console.log(error);
  }
}
