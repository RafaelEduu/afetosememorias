import api from "../lib/api";

export const getImages = async (id: string, page: string | null) => {
  try {
    const images = await api.get(`/getImages/${id}?page=${page}`);

    return { images };
  } catch (error) {
    Error(error.response.data.message);
  }
};
