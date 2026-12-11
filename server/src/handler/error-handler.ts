import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { AppError } from "../routes/errors/AppError";

export const errorHandler: FastifyInstance["errorHandler"] = function (
  error: Error,
  request: FastifyRequest,
  reply: FastifyReply
) {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      messsage: error.message,
      status: "error",
      error: error,
    });
  }

  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      status: "error",
      error: error,
    });
  }

  return reply.code(500).send({ message: "Internal server error." });
};
