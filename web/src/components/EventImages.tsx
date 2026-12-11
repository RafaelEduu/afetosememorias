import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Camera,
  Check,
  EllipsisVertical,
  MapPin,
  Share2,
  ShoppingCart,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { getEventDetails } from "../api/get-event-details";
import { getImages } from "../api/getImages";
import FocoImage from "./ImageFoco";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./ui/pagination";
import { ScrollArea } from "./ui/scroll-area";

export default function EventImages() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [imagesInCart, setImagesinCart] = useState<string[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [pageTokens, setPageTokens] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [imageFoco, setImageFoco] = useState("");

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(imagesInCart));
  }, [imagesInCart]);

  const setImageFocoOpenClose = () => {
    setOpen(!open);
  };

  const { data: eventData } = useQuery({
    queryKey: ["eventDetails", id],
    queryFn: id ? () => getEventDetails(id) : undefined,
  });

  const eventFolderImagesId = eventData?.data.imagesFolderId;

  const page: string | null = searchParams.get("page")
    ? searchParams.get("page")
    : "";

  const { data: eventImages } = useQuery({
    queryKey: ["eventDetails", page, eventFolderImagesId],
    queryFn: eventFolderImagesId
      ? () => getImages(eventFolderImagesId, page)
      : undefined,
  });

  function previousePage() {
    setSearchParams((params) => {
      params.set("page", String(pageTokens.at(-2) || ""));

      return params;
    });

    setPageTokens(pageTokens.slice(0, -1));
  }

  function nextPage() {
    if (!eventImages) {
      return;
    }
    const pageToken = eventImages.images.data.pagination.next_page;

    setSearchParams((params) => {
      params.set("page", pageToken);

      return params;
    });

    setPageTokens([...pageTokens, pageToken]);
  }

  const AddNewProductToCart = (imageId: string) => {
    if (imagesInCart.includes(imageId)) {
      setImagesinCart((prev) => prev.filter((item) => item !== imageId));
      return imagesInCart;
    }

    setImagesinCart((prev) => [...prev, imageId]);

    return imagesInCart;
  };

  const addImageInFoco = (focoImageId: string) => {
    setImageFoco(focoImageId);

    return imagesInCart ;
  };

  return (
    <ScrollArea className="">
      <div
        className="p-4 cursor-pointer flex justify-between "
        onClick={() => navigate("/")}
      >
        <ArrowLeft />
      </div>
      <div className="flex flex-col justify-center items-center gap-10">
        <div className="text-center pt-10">
          <div className="flex items-center gap-10 justify-center">
            <p className="font-medium text-3xl text-neutral-700">
              {eventData?.data.name}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Share2 size={18} />
              <EllipsisVertical size={18} />{" "}
            </div>
          </div>
          <p className="font-light text-2xl p-7 text-neutral-700">
            {eventData?.data.dateOfEvent}
          </p>
          <div className="flex gap-10">
            <div className="flex gap-2">
              <MapPin size={18} />
              <p className="font-extralight">Santa Cruz do Sul, RS</p>
            </div>
            <div className="flex gap-2 ">
              <Camera size={18} />
              <p>Rafael Eduardo Scherer</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 w-[85%]">
          {eventImages?.images.data.images.map((image: { id: string }) => {
            const isSelected = imagesInCart.includes(image.id);
            return (
              <div key={image.id} className="relative">
                <div className="flex justify-end">
                  <div
                    onClick={() => AddNewProductToCart(image.id)}
                    className={`${isSelected ? "bg-indigo-500" : "bg-slate-50"} cursor-pointer absolute bottom-2 right-2 z-10 w-[30px] h-[30px] rounded-full flex justify-center items-center`}
                  >
                    {!isSelected ? (
                      <ShoppingCart size={18} color="#818CF8" />
                    ) : (
                      <Check className="text-white" />
                    )}
                  </div>
                </div>
                {loading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-200 animate-pulse"></div>
                )}{" "}
                {/* arrumar o sistema de carregamento. O ideal seria um componente de carregamento individual para cada imagem. */}
                <img
                  src={`http://localhost:3333/images/${image.id}`}
                  alt=""
                  onLoad={() => setLoading(false)}
                  onClick={() => {
                    addImageInFoco(image.id);
                    setImageFocoOpenClose();
                  }}
                  className={`${isSelected ? "border-2 border-indigo-600" : ""} h-[194px] w-[129px] object-cover cursor-pointer`}
                />
                {open && (
                  <div key={image.id} className="bg-black/10 fixed inset-0 z-50 flex justify-center items-center">
                    <FocoImage
                      imageId={imageFoco}
                      onClose={setImageFocoOpenClose}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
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
                {eventImages?.images?.data?.pagination?.prevPage}
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink isActive size="default">
                {eventImages?.images?.data?.pagination?.page}
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink onClick={nextPage} size="default">
                {" "}
                {eventImages?.images?.data?.pagination?.nextPage}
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
      </div>
    </ScrollArea>
  );
}
