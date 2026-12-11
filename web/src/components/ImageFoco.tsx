import { useState } from "react";
import { Button } from "./ui/button";

export default function FocoImage({
  imageId,
  onClose,
}: {
  imageId: string;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(true);
  return (
    <div className="w-[90%] h-[80%] p-4 flex flex-col items-center justify-center gap-4">
      {loading && <div className="text-gray-100">Carregando...</div>}
      <img
        className="w-full h-full object-contain rounded-lg"
        src={`http://localhost:3333/images/${imageId}`}
        alt=""
        onLoad={() => setLoading(false)}
      />
      <Button onClick={onClose}>Fechar</Button>
    </div>
  );
}
