import { Copy, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

type EventsProps = {
  search: string;
  events: { name: string; dateOfEvent: string; id: string }[];
  filteredEvents?: { name: string; dateOfEvent: string; id: string }[];
};

type Event = {
  name: string;
  dateOfEvent: string;
  id: string;
};

export default function Events({
  search,
  events,
  filteredEvents,
}: EventsProps) {
  const navigate = useNavigate();

  const onClickEvent = (event?: Event) => {
    return navigate(`/event/${event?.id}`);
  };

  const onClickDeleteEvent = (event?: Event) => {
    console.log("Delete command executed");

    return navigate(`/event/${event?.id}`);
  };

  const onClickCopyEvent = async (event?: Event) => {
    await navigator.clipboard.writeText(
      `${new URL(window.location.href)}/view/${event?.id}`,
    );
    return navigate(`/images/${event?.id}`);
  };

  /*  const { data } = useQuery({
    queryKey: ["images"],
    queryFn: getImages,
  }); */

  return (
    <div>
      <Table>
        <TableCaption>Seus eventos</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Data</TableHead>
            <TableHead>Local</TableHead>
            <TableHead>Copiar</TableHead>
            <TableHead>Deletar</TableHead>
          </TableRow>
        </TableHeader>

        {search.length > 0
          ? filteredEvents?.map(
              (event: { name: string; dateOfEvent: string; id: string }) => (
                <TableBody key={event.id}>
                  <TableRow className="text-center">
                    <TableCell className="font-medium cursor-pointer ">
                      {event.name}
                    </TableCell>
                    <TableCell>{event.dateOfEvent}</TableCell>

                    <TableCell>{"teste"}</TableCell>
                    <TableCell
                      className="cursor-pointer flex justify-center items-center"
                      /*   onClick={() => onClickEvent("deleteEvent", event)} */
                    >
                      <Copy className="text-green-400" />
                    </TableCell>
                    <TableCell className="cursor-pointer flex justify-center">
                      <Trash2 className="text-red-400" />
                    </TableCell>
                  </TableRow>
                </TableBody>
              ),
            )
          : events?.map(
              (event: { name: string; dateOfEvent: string; id: string }) => (
                <TableBody className="">
                  <TableRow className="text-center ">
                    <TableCell
                      className="font-medium cursor-pointer "
                      key={event.id}
                      onClick={() => onClickEvent(event)}
                    >
                      {event.name}
                    </TableCell>
                    <TableCell>{event.dateOfEvent}</TableCell>
                    <TableCell>{"teste"}</TableCell>
                    <TableCell
                      className="cursor-pointer "
                      onClick={() => onClickCopyEvent(event)}
                    >
                      <div className="flex justify-center items-center">
                        <Copy className="text-green-400" />
                      </div>
                    </TableCell>
                    <TableCell
                      className="cursor-pointer "
                      onClick={() => onClickDeleteEvent(event)}
                    >
                      <div className="flex justify-center items-center">
                        <Trash2 className="text-red-400 " />
                      </div>
                    </TableCell>
                  </TableRow>
                </TableBody>
              ),
            )}
      </Table>
    </div>
  );
}
