import axios from "axios";
import { FastifyReply, FastifyRequest } from "fastify";
import { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { google } from "googleapis";
import z from "zod";
import { prisma } from "../lib/prisma";
import { User } from "../types/Types";
import { AppError } from "./errors/AppError";

export const userRoute: FastifyPluginAsyncZod = async (app) => {
  const auth = new google.auth.OAuth2(
    process.env.CLIENT_ID,
    process.env.CLIENT_SECRET_ID,
    "http://localhost:3333/oauth2callback",
  );

  const SCOPE = [
    "https://www.googleapis.com/auth/drive.file",
    "https://www.googleapis.com/auth/userinfo.profile",
    "https://www.googleapis.com/auth/userinfo.email",
    "openid",
  ];

  app.get(
    "/user/:login",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const paramsSchema = z.object({
        login: z.string()
      });

      const { login } = paramsSchema.parse(request.params);

      try {
        const user: User = await prisma.user.findFirstOrThrow({
          where: {
            email: login,
          },
        });

         if (!user) {
          throw new AppError("Não foi possível encontrar esse usuário.", 400);
        }

        return user;
      } catch (error) {
         throw new AppError("Não foi possível encontrar o usuário.", 400);
      }
    },
  );

  app.get("/getAuthURL", (req: FastifyRequest, res: FastifyReply) => {
    const authUrl = auth.generateAuthUrl({
      access_type: "offline",
      scope: SCOPE,
    });

    return res.send(authUrl);
  });

  app.get("/oauth2callback", async (req: FastifyRequest, reply: FastifyReply) => {
    try {
      const paramsSchema = z.object({
        code: z.string(),
      });

      const { code } = paramsSchema.parse(req.query);

      const tokens = await auth.getToken(code);
      const refresh_token = tokens.tokens.refresh_token;
      auth.setCredentials({ refresh_token });

      const userInfo = await axios
        .get("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${tokens.tokens.access_token}` },
        })
        .then((res) => res);

      const user: User | null = await prisma.user.findUnique({
        where: {
          googleId: userInfo.data.sub,
        },
      });

      if (!user) {
        await prisma.user.create({
          data: {
            avatarUrl: userInfo.data.picture,
            email: userInfo.data.email,
            name: userInfo.data.name,
            googleId: userInfo.data.sub,
            access_token: refresh_token, // mudar o campo "access_token" para "refresh_token" no banco de dados
          },
        });
      }

      if (user && user.access_token != refresh_token) {
        await prisma.user.update({
          where: {
            googleId: userInfo.data.sub,
          },
          data: {
            access_token: refresh_token,
          },
        });
      }

      const token = app.jwt.sign(
        {
          name: userInfo.data.name,
          expiresIn: "30 days",
          email: userInfo.data.email,
          avatarUrl: userInfo.data.picture,
        },
        {
          sub: userInfo.data.sub,
        },
      );

      return reply.redirect(`http://localhost:5173/login?token=${token}`);
    } catch (error) {
      console.log(error);
    }

    return reply.redirect("http://localhost:5173");
  });
};
