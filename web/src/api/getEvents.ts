import api from "../lib/api";
import Error from "../toast/Error";

export const getEvents = async (page: number) => {
  try {
    const events = await api.get(`/events?page=${page}`); 
    return events;
  } catch (error) {
    Error(error.response.data.message);
  }
};
