import z from "zod";
import { authDrive } from "../lib/preHandler";
import { prisma } from "../lib/prisma";

export const buyImages = (app: any) => {
  app.post("/buyImages/folderId/:buyImagesFolderId", async (request, reply) => {
    try {
      
      const nodemailer = require("nodemailer");

      const bodySchema = z.object({
        dataImages: z.array(z.string()),
        userId: z.string(),
        eventId: z.string(),
      });

      const paramsSchema = z.object({
        buyImagesFolderId: z.string(),
      });

      const { dataImages, userId, eventId } = bodySchema.parse(request.body);
      const { buyImagesFolderId } = paramsSchema.parse(request.params);

      const user = await prisma.user.findUnique({
        where: {
          id: userId,
        },
      });

      const evet = await prisma.event.findUnique({
        where: {
          id: eventId,
        },
      });

      const auth = await authDrive("rafaeleduardoscherer44@gmail.com");



      const createFile = async () => {
        const res = await auth?.drive.files.create({
          requestBody: {
            name: user?.name,
            mimeType: "application/vnd.google-apps.folder",
            parents: [buyImagesFolderId],
            description: `Fotos adquiridas por ${user?.name}, do evento ${evet?.name}, no dia ${evet?.createdAt}`,
          },
        });
        return res;
      };

      const folderId = await createFile();

      await auth?.drive.permissions.create({
        fileId: folderId?.data.id,
        requestBody: {
          type: "anyone",
          role: "reader",
        },
      });

      await Promise.all(
        dataImages.map(async (imagesId, index) => {
          return auth?.drive.files.copy({
            fileId: imagesId,
            requestBody: {
              name: `foto-${index + 1}.jpg`,
              parents: [folderId.data.id],
            },
          });
        }),
      );

      await prisma.purchasedImages.create({
        data: {
          eventId,
          userId,
          EventImages: dataImages,
        },
      });

      /*  const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: "rafaeleduardoscherer44@gmail.com",
          pass: "hrbfgjkmyzyzzudx",
        },
      });

      (async () => {
        const info = await transporter.sendMail({
          from: '"Afetos e Memórias" <rafaeleduardoscherer44@gmail.com>',
          to: "schererrafael45@gmail.com, schererrafel45@gmail.com",
          subject: "Fotos - Afetos e memórias",
          text: "Suas fotos chegaram", // Plain-text version of the message
          html: `<b>Suas fotos selecionadas estão disponíveis!</b> ${dataImages
            .map((imageId, index) => {
              return `<a href='https://drive.google.com/drive/folders/${folderId.data.id}'>https://drive.google.com/drive/folders/${folderId.data.id}</a>`;
            })
            .join(" ")}`,
        });

        console.log("Message sent:", info.messageId);
      })(); */

      /* reply.header("Content-Type", "image/jpeg");
      return reply.send(driveRes.data); */
    } catch (error) {
      console.log(error);
    }
  });
};
