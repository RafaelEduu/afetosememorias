import axios from "axios";

export default async function preference(app: any, reply: any) {
  await app.get("/preference", async (req: any, res: any) => {
    try {
      const response = await axios.post(
        "https://api.mercadopago.com/v1/orders",  

      // Corpo da requisição
      {
        type: "online",
        processing_mode: "automatic",
        total_amount: "10.00",
        external_reference: "ext_ref_1234",

        payer: {
          email: "test@gmail.com",
        },

        transactions: {
          payments: [
            {
              amount: "10.00",
              payment_method: {
                id: "pix",
                type: "bank_transfer",
              },
              expiration_time: "P3Y6M4DT12H30M5S",
            },
          ],
        },
      },

      // Configurações e cabeçalhos HTTP
      {
        headers: {
          Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
          "X-Idempotency-Key": crypto.randomUUID(),
        },
      },
    );

    return response.data;
  } catch (error) {
    console.log(error);
  }
})}
