import api from "../lib/api";

export const getPreferenceId = async () => {
  try {
    const data = await api.get(`/preference`);
    console.log(data)

    return data;
  } catch (error) {
    console.log(error);
  }
};
