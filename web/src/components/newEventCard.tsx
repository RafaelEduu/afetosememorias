import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import React from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import { createNewEvent } from "../api/create-new-event";
import Error from "../toast/Error";
import { Button } from "./ui/button";
import { Calendar } from "./ui/calendar";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { ScrollArea } from "./ui/scroll-area";
import { Textarea } from "./ui/textarea";

export function NewEventCard({ onClose, page }) {
  const schema = z.object({
    name: z.string(),
    description: z.string(),
    dateOfEvent: z.date(),
    priceOfUnique: z.string(),
  });
  const [date, setDate] = React.useState<Date | undefined>(new Date());

  console.log(date);
  type InfoSchema = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<InfoSchema>({
    resolver: zodResolver(schema),
  });

  if (errors) {
    Error(
      errors.name?.message ||
        errors.description?.message ||
        errors.dateOfEvent?.message ||
        errors.priceOfUnique?.message,
    );
  }

  const { mutateAsync: createNewEventRegister, isSuccess, isLoading } = useMutation({
    mutationFn: createNewEvent,
    /* onSuccess(response) {
      queryClient.setQueryData(["handle-event-id", page], (data) => {
        if (!data) {
          return {
            dataEvent: [response],
            pagination: {
              path: "",
              page: "1",
              prev_page_url: false,
              next_page: 1,
              lastPage: 1,
              prevPage: undefined,
              totalDeRegistros: 1,
            },
          };
        }

        const dataEventProp = [response, ...data.dataEvent];
        if (dataEventProp.length >= 10) {
          dataEventProp.pop();
        }

        return {
          dataaEvent: dataEventProp,
          pagination: data.pagination,
        };
      });
    }, */
  });
  if (isSuccess) {
    onClose();
  }

  async function HandleCreateEvent(data: InfoSchema) {
    try {
      createNewEventRegister(data);
    } catch (error) {
      Error(
        error.response.data.message ||
          "Ocorreu um erro ao criar o evento. Por favor, tente novamente.",
      );
    }
  }

  return (
    <Card className="fixed h-135 w-[40%]">
      <CardHeader>
        <CardTitle className="text-center">Cadastre um novo evento</CardTitle>
      </CardHeader>{" "}
      <form onSubmit={handleSubmit(HandleCreateEvent)}>
        <CardContent className="flex flex-col">
          <ScrollArea className="h-95">
            <div className="flex flex-wrap items-end align-bottom">
              <div className="gap-1 flex flex-col max-[760px]:pb-2 max-[760px]:pt-2 pr-5">
                <Label> Identificação e configurações:</Label>
                <Popover>
                  <PopoverTrigger asChild></PopoverTrigger>
                  <PopoverContent className="w-auto p-0"></PopoverContent>
                </Popover>
              </div>
              <section className="flex items-center flex-wrap gap-6 max-[760px]:gap-2 max-[760px]:pl-0 min-[760px]:pt-5">
                <div className="flex h-full"></div>
                <div className=""></div>
              </section>
            </div>
            <div className="pt-4">
              <p className="pb-2">Nome do evento:</p>
              <Input className="w-60" {...register("name")} required />
              <div className="flex flex-row flex-wrap"> </div>
            </div>
            <div className="pt-4">
              <p className="pb-2">Descrição do evento:</p>
              <Textarea
                className="w-60"
                {...register("description")}
                required
              />
              <div className="flex flex-row flex-wrap"> </div>
            </div>
            <div className="pt-4 ">
              <p className="pb-2">Data do evento:</p>
              <Calendar
                mode="single"
                selected={date}
                onSelect={(date) => {
                  setDate(date);
                  setValue("dateOfEvent", date);
                }}
                required
                className="w-[50%]"
              />
              <div className="flex flex-row flex-wrap"> </div>
            </div>
            <div className="pt-4">
              <p className="pb-2">Preço por foto:</p>
              <Input className="w-min" {...register("priceOfUnique")} />
              <div className="flex flex-row flex-wrap"> </div>
            </div>
          </ScrollArea>
          <CardFooter className="justify-between w-[95%] pt-2">
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
            <Button type="submit" disabled={isLoading}>
              Cadastrar
            </Button>
          </CardFooter>
        </CardContent>
      </form>
    </Card>
  );
}
