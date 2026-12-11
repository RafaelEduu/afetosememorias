import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from "fastify-type-provider-zod";
import { buyImages } from "./routes/buyImages";
import { events } from "./routes/events";
import { userRoute } from "./routes/userRoute";

const app = fastify().withTypeProvider<ZodTypeProvider>();
app.setSerializerCompiler(serializerCompiler);
app.setValidatorCompiler(validatorCompiler);

app.register(cors, {
  origin: true,
  methods: ["GET", "POST", "PUT", "DELETE"], // Libera os métodos que você usa
  credentials: true,
});
app.register(multipart, {
  limits: {
    fileSize: 30 * 1024 * 1024,
  },
});
app.register(userRoute);
app.register(events);
app.register(buyImages);
app.register(jwt, {
  secret: "kasjdmkalsdmioakmdoiwqmdaksmfkdaslmcnoja",
});
app.register(preference)

// SDK do Mercado Pago
import { MercadoPagoConfig } from "mercadopago";
import preference from "./routes/preference";
// Adicione credenciais
const client = new MercadoPagoConfig({
  accessToken: process.env.ACCESS_TOKEN_MERCADO_PAGO
});

export default client;


app
  .listen({
    port: 3333,
    host: "0.0.0.0",
  })
  .then(() => {
    console.log("Server Running");
  });
