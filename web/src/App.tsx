import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";
import { z } from "zod";
import { getEvents } from "./api/getEvents";
import Events from "./components/Events";
import { NewEventCard } from "./components/newEventCard";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "./components/ui/pagination";

export default function CreatorContent() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");

  

  const [images] = useState<InfoSchema[]>([]);
  const [open, setOpen] = useState(false);

 /*  const schema = z.object({
    id: z.number(),
  });
  type InfoSchema = z.infer<typeof schema>;

  const { register, handleSubmit } = useForm<InfoSchema>({
    resolver: zodResolver(schema),
  });
  const { data } = useQuery({
    queryKey: ["images"],
    queryFn: getImages,
  });
 */
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(images));
    console.log(images);
  }, [images]);

  const setCardOpenClose = () => {
    setOpen(!open);
  };

  const dataFilter = z.object({
    dataFilter: z.string(),
  });
  type dataFilterSchema = z.infer<typeof dataFilter>;

  const { register, handleSubmit } = useForm<dataFilterSchema>({
    resolver: zodResolver(dataFilter),
    progressive: true,
  });

  async function handleFilteredEvents(data: dataFilterSchema) {
    setSearch(data.dataFilter.toLowerCase());
  }

  const page: number = searchParams.get("page")
    ? Number(searchParams.get("page"))
    : 1;

  const { data: eventsData, isLoading } = useQuery({
    queryKey: ["events", page],
    queryFn: () => getEvents(page),
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  const filteredEvents = eventsData?.data?.events?.filter((event: any) =>
    event?.name.toLowerCase().includes(search),
  );

  function firstPage() {
    setSearchParams((params) => {
      params.set("page", "1");

      return params;
    });
  }

  function previousePage() {
    if (page - 1 <= 0) {
      return;
    }

    setSearchParams((params) => {
      params.set("page", String(page - 1));

      return params;
    });
  }

  function nextPage() {
    if (!eventsData) {
      return;
    } 

    if (page + 1 > eventsData?.data.pagination.lastPage) {
      return;
    }

    setSearchParams((params) => {
      params.set("page", String(page + 1));

      return params;
    });
  }

  function lastPage() {
    if (!eventsData?.data) {
      return;
    }

    setSearchParams((params) => {
      params.set("page", String(eventsData?.data.pagination.lastPage));

      return params;
    });
  }

  return (
    <div className="h-[80%]">
      <div className="flex flex-col w-[95%] mx-auto">
        <form
          className="w-full pt-2 justify-center flex"
          onChange={handleSubmit(handleFilteredEvents)}
        >
          <Input
            placeholder="Pesquisar eventos..."
            {...register("dataFilter")}
          />
        </form>
      </div>
      <div className="h-full flex flex-col justify-between">
        {filteredEvents ? (
          <Events
            search={search}
            events={eventsData?.data.events}
            filteredEvents={filteredEvents}
          />
        ) : (
          <Events search={search} events={eventsData?.data.events} />
        )}

        {/* {search.length > 0 ? filteredEvents.map((event: any) => {
        return (
          <Events event={event} />
        )
      }) : eventsData?.data.events.map((event: any) => {
        return (
          <Events event={event} />
        ) 
      })} */}
        <div>
          <Pagination className="pb-6 ">
            <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={previousePage}
                size="default"
                className="cursor-pointer"
              />
            </PaginationItem>

            <PaginationItem>
              <PaginationLink href="#" onClick={previousePage} size="default">
              {eventsData?.data?.pagination?.nextPage}
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink isActive size="default">
                {eventsData?.data?.pagination?.nextPage}
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink onClick={nextPage} size="default">
                {" "}
               {eventsData?.data?.pagination?.nextPage}
              </PaginationLink>
            </PaginationItem>

            <PaginationItem>
              <PaginationNext
                onClick={nextPage}
                size="default"
                className="cursor-pointer"
              />
            </PaginationItem>
          </PaginationContent>
          </Pagination>
          <div className="w-full items-end flex justify-end sticky">
            <div className="fixed justify-end flex p-10 ">
              <Button
                variant="default"
                className="text-lg text-gray-600 border-neutral-900 bg-zinc-100 border hover:scale-105 hover:bg-zinc-200"
                onClick={setCardOpenClose}
              >
                +
              </Button>
            </div>
          </div>
        </div>
        {open ? (
          <div className="fixed inset-0 z-50 flex justify-center items-center bg-black/50">
            <NewEventCard onClose={setCardOpenClose} page={page} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* {data?.images.data.map((image) => {
        return (
          <div key={image.id}>
            <img
              src={`http://localhost:3333/images/${image.id}`}
              alt=""
              className="w-100"
            />
            <button type="button" onClick={() => AddNewProductToCart(image.id)}>
              Carrinho
            </button>
          </div>
        );
      })} 
        
          <button onClick={() => Enviar()}>Enviar produtos</button> 
          */
