import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getEventDetails } from "../api/get-event-details";
import api from "../lib/api";
import Error from "../toast/Error";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Progress } from "./ui/progress";

export const EventDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [progress, setProgress] = useState(0);
  const [imagesExist, setImagesExist] = useState(false);
  const [uploadImagesNumber, setUploadImagesNumber] = useState(0);
  const [totalImagesToUpload, setTotalImagesToUpload] = useState(0);

  const {
    data: eventData,

    error,
  } = useQuery({
    queryKey: ["eventDetails", id],
    queryFn: id ? () => getEventDetails(id) : undefined,
  });

  if (error) {
    navigate("/");
  }

  async function uploadImages(dataImages: File) {
    try {
      if (dataImages.type !== "image/jpeg" && dataImages.type !== "image/png") {
        Error("Apenas arquivos do tipo JPEG ou PNG são permitidos.");
        return;
      }

      await api.post(
        `/eventImages/rafaeleduardoscherer44@gmail.com/folderId/${eventData?.data.imagesFolderId}`,
        {
          dataImages,
        },
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: (ProgressEvent) => {
            if (ProgressEvent.total) {
              setProgress((ProgressEvent.loaded * 100) / ProgressEvent.total);
            }
          },
        },
      );
      setUploadImagesNumber(uploadImagesNumber + 1);
    } catch (error) {
      Error(
        "Ocorreu um erro ao fazer o upload das imagens. Por favor, tente novamente.",
      );
      console.error(error);
    }
  }

  const { mutateAsync: uploadImagesToEvent } = useMutation({
    mutationFn: uploadImages,
  });

  const handleUploadImages = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setTotalImagesToUpload((event.target[0].files as FileList).length);
    const file = event.target[0].files as FileList;
    if (!file) {
      return Error(
        "Nenhum arquivo selecionado. Por favor, escolha um arquivo para upload.",
      );
    }

    setImagesExist(true);

    for (const image of file) {
      await uploadImagesToEvent(image);
    }
    setUploadImagesNumber(0)
    setTotalImagesToUpload(0)

    setImagesExist(false);
  };

  return (
    <div className="h-[75%]">
      <div
        className="p-4 cursor-pointer flex justify-between "
        onClick={() => navigate("/")}
      >
        <ArrowLeft />
        <Button className="text-lg">Editar</Button>
      </div>
      <div className="flex flex-col h-full">
        <div>
          <div className="flex p-5 justify-between">
            <p className="text-4xl text-neutral-600 font-bold">
              {eventData?.data.name}
            </p>
            <p className="text-2xl text-neutral-600 font-bold">
              {eventData?.data.dateOfEvent}
            </p>
          </div>
          <div>
            <p className="text-lg text-neutral-600 font-medium pl-5">
              Evento de formatura da turma 302 da EFASC, em Santa Cruz do Sul.
            </p>
          </div>
        </div>

        <div className="flex p-5 justify-around pt-15 text-center flex-wrap">
          <div className="border border-zinc-800 p-10 rounded-xl w-[300px] h-[150px]">
            <p className="text-md font-light">Preço por imagem</p>
            <p className="text-lg font-bold">
              R$ {eventData?.data.priceOfUnique}
            </p>
          </div>
          <div className="border border-zinc-800 p-10 rounded-xl w-[300px] h-[150px]">
            <p className="text-md font-light">Localização</p>
            <p className="text-lg font-bold"> Santa Cruz do Sul</p>
          </div>
          <form onSubmit={handleUploadImages} className="w-[300px] h-[150px]">
            <div className="border rounded-xl border-zinc-800 w-full h-full flex items-center justify-center">
              {imagesExist === true ? (
                <div className="w-[95%]">
                  <Progress value={progress} />
                  <div>
                  <p>{uploadImagesNumber} de {totalImagesToUpload} imagens enviadas</p>
                  </div>
                </div>
              ) : (
                <div className="w-[95%]">
                  <Input id="picture" type="file" multiple />
                  <Button type="submit" className="mt-5">
                    Enviar
                  </Button>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
