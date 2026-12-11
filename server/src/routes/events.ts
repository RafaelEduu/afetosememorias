import { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { google } from "googleapis";
import sharp from "sharp";
import z from "zod";
import { authDrive } from "../lib/preHandler";
import { prisma } from "../lib/prisma";
import { AppError } from "./errors/AppError";
var streamToBuffer = require("stream-to-buffer");
const { buffer } = require("node:stream/consumers");

export const events: FastifyPluginAsyncZod = async (app) => {
  app.get("/events", async (request, reply) => {
    try {
      const queryParams = z.object({
        page: z.string().regex(/^\d+$/).default("1"),
      });


      let page = parseInt(queryParams.parse(request.query).page);
      const limit = 8;
      var lastPage = 1;
      let prevPage;
      const countEvents = await prisma.event.count();

      if (countEvents !== 0) {
        lastPage = Math.round(countEvents / limit);
      } else {
        throw new AppError("Não foi possível encontrar nenhum evento.", 404);
      }

      if (page == 1) {
        prevPage = null;
      } else {
        prevPage = page - 1;
      }

      const events = await prisma.event.findMany({
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * limit,
        take: 8,
      });
      console.log(page)

      if (!events) {
        throw new AppError("Não foi encontrado nenhum registro de evento.", 404);
      }

      const next_page =
        Number(page) + Number(1) > lastPage ? null : Number(page) + Number(1);

      const pagination = {
        path: "/",
        pageNumber: page,
        prev_page_url: page - 1 >= 1 ? page  - 1 : false,
        next_page,
        lastPage,
        prevPage,
        totalDeRegistros: countEvents,
      };

      return reply.send({ events, pagination });
    } catch (error) {
      console.log(error)
      throw new AppError("Ocorreu um erro ao buscar os eventos.", 500); 
    }
  });

  app.post("/eventInformations/:email", async (request, reply) => {
    const bodySchema = z.object({
      name: z.string(),
      description: z.string(),
      dateOfEvent: z.string(),
      priceOfUnique: z.string(),
    });

    const paramsSchema = z.object({
      email: z.string(),
    });

    const { name, description, dateOfEvent, priceOfUnique } = bodySchema.parse(
      request.body,
    );

    const { email } = paramsSchema.parse(request.params);

    try {
      const auth = await authDrive("rafaeleduardoscherer44@gmail.com");
      const createFile = async () => {
        const res = await auth?.drive.files.create({
          requestBody: {
            name,
            mimeType: "application/vnd.google-apps.folder",
            parents: ["1ipQCCC6Chij9EWOgU7ugRd48gtAJsJym"],
            description: "Fotos do evento",
          },
        });

        return res;
      };

      const folderId = await createFile();

      if (!folderId) {
        throw new AppError("Não foi possível criar a pasta do evento.", 500);
      }

      const createBuyFolder = async () => {
        const res = await auth?.drive.files.create({
          requestBody: {
            name: "Compras",
            mimeType: "application/vnd.google-apps.folder",
            parents: [folderId?.data.id],
            description: "Compras do evento",
          },
        });

        return res;
      };

      const createImagesFolderId = async () => {
        const res = await auth?.drive.files.create({
          requestBody: {
            name: "Images do Evento",
            mimeType: "application/vnd.google-apps.folder",
            parents: [folderId?.data.id],
            description: "Imagens do evento",
          },
        });

        return res;
      };

      const buyFolder = await createBuyFolder();
      const imagesFolder = await createImagesFolderId();
      const folderIdSelected = folderId?.data.id;

      if (!buyFolder || !imagesFolder || !folderIdSelected) {
        throw new AppError("Não foi possível criar as pastas do evento.", 500);
      }

      const event = await prisma.event.create({
        data: {
          name,
          mainImage: "https://teste.com",
          description,
          folderId: folderIdSelected,
          buyFolderId: buyFolder?.data?.id,
          imagesFolderId: imagesFolder?.data?.id,
          priceOfUnique,
          dateOfEvent,
        },
      });
    } catch (error) {
      throw new AppError("Ocorreu um erro ao criar o evento.", 500);
    }
  });

  app.post(
    "/eventImages/:email/folderId/:imagesFolderId",
    async (request, reply) => {
      const paramsSchema = z.object({
        email: z.string(),
        imagesFolderId: z.string(),
      });

      const { email, imagesFolderId } = paramsSchema.parse(request.params);

      try {
        const uploads: Promise<any>[] = [];

        const auth = await authDrive(email);

        console.log(auth)

        const uploadFile = async (part, event: string, folderId: string) => {
          return new Promise((resolve, reject) => {
            auth?.auth.setCredentials({ refresh_token: auth?.refresh_token });
            const stream = google
              .drive({ version: "v3", auth: auth?.auth })
              .files.create(
                {
                  media: {
                    mimeType: part.mimeType,
                    body: part.file,
                  },

                  requestBody: {
                    name: part.filename,
                    parents: [imagesFolderId],
                  },
                },
                (error, result) => {
                  if (error) return reject(error);
                  resolve(result);
                },
              );

            return stream;
          });
        };

        console.log(uploadFile, 'upload file <---')

        for await (const part of request.files()) {
          if (part.file) {
            uploads.push(uploadFile(part, "evento", imagesFolderId));
          }
        }

        await Promise.all(uploads);
        return reply.send({ message: "Upload completo" });
      } catch (error) {
        console.log(error)
        throw new AppError("Ocorreu um erro ao enviar as imagens do evento.", 500);
      }
    },
  );

  app.get("/getImages/:fileId", async (request, reply) => {
    const paramsSchema = z.object({
      fileId: z.string(),
    });

    const pageToken = request.query.page;
    const limit = 10;
    var lastPage = 1;
    let prevPage;

    const email = "rafaeleduardoscherer44@gmail.com";

    const { fileId } = paramsSchema.parse(request.params);

    const auth = await authDrive(email);
    console.log(pageToken);

    const getImagesLength = await auth?.drive.files.list({
      q: `'${fileId}' in parents`,
      fields: "files(id, name, mimeType), nextPageToken",
    });

    const res = await auth?.drive.files.list({
      q: `'${fileId}' in parents`,
      fields: "files(id, name, mimeType), nextPageToken",
      pageSize: 16,
      pageToken,
    });

    const countEvents = getImagesLength?.data.files?.length || 0;

    if (countEvents !== 0) {
      lastPage = Math.round(countEvents / limit);
    } else {
      throw new AppError("Não foi possível encontrar nenhuma análise cadastrada.", 404);
    }
    /* 
    if (pageToken == 1) {
      prevPage = null;
    } else {
      prevPage = pageToken - 1;
    }
 */
    const images = res?.data.files?.map((file) => ({
      id: file.id,
      name: file.name,
      mimeType: file.mimeType,
    }));

    /* const next_page =
      Number(pageToken) + Number(1) > lastPage
        ? null
        : Number(pageToken) + Number(1); */

    const pagination = {
      path: "/",
      pageToken,
      prev_page_url: pageToken - 1 >= 1 ? pageToken - 1 : false,
      next_page: res?.data.nextPageToken,
      lastPage,
      prevPage,
    };

    return reply.send({ images, pagination });
  });

  app.get("/images/:id", async (request, reply) => {
    try {
      const paramsSchema = z.object({
        id: z.string(),
      });

      const { id: fileId } = paramsSchema.parse(request.params);
      const auth = await authDrive("rafaeleduardoscherer44@gmail.com");

      const driveRes = await auth?.drive.files.get(
        { fileId: fileId, alt: "media" },
        { responseType: "stream" },
      );
      const driveStream = driveRes?.data;

      const buf = await buffer(driveStream);

      const transformer = await sharp(buf)
        .resize(800)
        .webp({ quality: 80 })
        .toBuffer();

      reply.header("Content-Type", "image/webp");
      return reply.send(transformer);
    } catch (error) {
      throw new AppError("Ocorreu um erro ao buscar a imagem do evento.", 500);
    }
  });

  app.get("/event/:id", async (request, reply) => {
    const paramsSchema = z.object({
      id: z.string(),
    });

    const { id } = paramsSchema.parse(request.params);

    try {
      const event = await prisma.event.findUnique({
        where: {
          id,
        },
      });

      return event;
    } catch (error) {
      throw new AppError("Ocorreu um erro ao buscar o evento.", 500);
    }
  });
};
