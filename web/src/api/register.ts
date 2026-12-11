import api from "../lib/api";

export const useRegister = () => {
  const login = async () => {
    const url = await api.get("/getAuthURL");
    window.location.href = url.data;
  };

  return { login };
};

