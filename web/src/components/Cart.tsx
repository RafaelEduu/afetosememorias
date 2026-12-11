import { useQuery } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useBuyImages } from "../api/buy-images";
import { getEventDetails } from "../api/get-event-details";
import PaymentButton from "./paymentButton";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Label } from "./ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { ScrollArea } from "./ui/scroll-area";

type InterpretationCardProps = {
  onClose: () => void;
};

export function Cart({ onClose }: InterpretationCardProps) {
  const dataImages = JSON.parse(localStorage.getItem("cart") || "[]");

  const url = window.location.pathname;
  const id = url.split("/")[2];

  const Enviar = () => {
    useBuyImages(dataImages);
    localStorage.clear();
    localStorage.removeItem("cart");
  };

  const { data: eventsData } = useQuery({
    queryKey: ["eventDetails", id],
    queryFn: id ? () => getEventDetails(id) : undefined,
  });

  return (
    <Card className="fixed h-135 w-[40%]">
      <CardHeader>
        <CardTitle>Carrinho de compras</CardTitle>
        <CardDescription>
          Após finaliar a compra, será enviado um link para o donwload das
          imagens na máxima qualidade.
        </CardDescription>
      </CardHeader>{" "}
      <form /* onSubmit={handleSubmit(HandleCreateEvent)} */>
        <CardContent className="flex flex-col">
          <ScrollArea className="h-[100]">
            <div className="flex flex-wrap align-bottom flex-col">
              <div className="gap-1 flex flex-col max-[760px]:pb-2 max-[760px]:pt-2 pr-5">
                <Label> Suas imagens: {dataImages.length} fotos</Label>
                <PaymentButton />
                <Popover>
                  <PopoverTrigger asChild></PopoverTrigger>
                  <PopoverContent className="w-auto p-0"></PopoverContent>
                </Popover>
              </div>
              {dataImages ? (
                <div className="p-5">
                  <ScrollArea className="h-62.5">
                    {dataImages.map((id: number) => {
                      return (
                        <div className="pt-2 mx-auto flex justify-between items-center w-[80%]">
                          <img
                            key={id}
                            src={`http://localhost:3333/images/${id}`}
                            alt=""
                            className="h-32.25 w-17.25 object-cover"
                          />
                          <p>R$: {eventsData?.data.priceOfUnique},00</p>
                        </div>
                      );
                    })}
                  </ScrollArea>
                </div>
              ) : (
                <div>Você ainda não adicionou nenhuma imagem ao carrinho.</div>
              )}
              <section className="flex  font-light items-center justify-between flex-wrap gap-6 max-[760px]:gap-2 max-[760px]:pl-0 min-[760px]:pt-5">
                <div className="flex gap-2 items-center h-full">
                  <Trash2 size={15} className="text-red-400" />
                  <Button
                    variant="outline"
                    onClick={() => localStorage.clear()}
                  >
                    Remover todas as fotos
                  </Button>
                </div>
                <div className="flex gap-10">
                  <div>
                    <p>Valor total</p>
                  </div>
                  <div className="">
                    <p>
                      R$: {dataImages.length * eventsData?.data.priceOfUnique}
                      ,00
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </ScrollArea>
          <CardFooter className="justify-between w-[95%] pt-2">
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
            <Button type="submit" onClick={() => Enviar()}>
              Comprar
            </Button>
{/*             <PaymentButton /> */}
          </CardFooter>
        </CardContent>
      </form>
    </Card>
  );
}
