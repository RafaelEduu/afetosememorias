import api from "../lib/api";

export const getEventDetails = async (id: string) => {
  try {
    const data = await api.get(`event/${id}`);

    return data;
  } catch (error) {
    Error(error.response.data.message);
  }
};
