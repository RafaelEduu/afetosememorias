import api from "../lib/api";

export async function uploadImages(dataImages: File[]) {
  try {

    if(dataImages.file.type !== "image/jpeg" && dataImages.file.type !== "image/png") {
      throw new Error('Apenas arquivos do tipo JPEG ou PNG são permitidos.');
    }

    const result = await api.post(
      "/eventImages/rafaeleduardoscherer44@gmail.com/folderId/1ipQCCC6Chij9EWOgU7ugRd48gtAJsJym?hl=pt-br",
      {
        dataImages,
      },
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (ProgressEvent) => {
          return ProgressEvent.progress;
        },
      },
    );

    return result.data;
  } catch {
    Error('Ocorreu um erro ao fazer o upload das imagens. Por favor, tente novamente.');
  }
}
