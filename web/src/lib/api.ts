import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3333", /* "https://solosbrasil-production.up.railway.app", */
  withCredentials: true,
});

export default api;