import { google } from "googleapis";
import { prisma } from "./prisma";

export async function authDrive(email?: string) {
  try {
    const user = await prisma.user.findFirstOrThrow({
      where: {
        email,
      },
    });

    const refresh_token = user.access_token;

    const client_id = process.env.CLIENT_ID 
    const client_secret = process.env.CLIENT_SECRET_ID;

    const auth = new google.auth.OAuth2(
      client_id,
      client_secret,
      "http://localhost:3333/oauth2callback",
    );

    auth.setCredentials({
      refresh_token,
    });

    const drive = google.drive({
      version: "v3",
      auth,
    });

    return { auth, refresh_token, drive };
  } catch (error) {
    console.log("erro no preHandler", error);
  }
}
