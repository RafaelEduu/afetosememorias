import api from "../lib/api";
import Error from "../toast/Error";
import Sucess from "../toast/Sucess";

type dataEvent = {
  name: string;
  description: string;
  dateOfEvent: Date;
  priceOfUnique: string;
};

export async function createNewEvent(dataEvent: dataEvent) {
  console.log(dataEvent.name);
  try {
    const result = await api.post(
      "/eventInformations/rafaeleduardoscherer44@gmail.com",
      {
        name: dataEvent.name,
        description: dataEvent.description,
        priceOfUnique: dataEvent.priceOfUnique,
        dateOfEvent: dataEvent.dateOfEvent,
      },
    );

    Sucess("Evento criado com sucesso!");
    return result.data;
  } catch (error) {
   Error(error.response.data.message);
  }
}
