import { initMercadoPago } from "@mercadopago/sdk-react";
import { useQuery } from "@tanstack/react-query";
import { getPreferenceId } from "../api/get-preference-id";

// Inicialize o Mercado Pago com seu Public Key
initMercadoPago('APP_USR-28233c69-4e78-4162-b6c9-4868065dff80');

const PaymentButton = () => {
  const { data: preferenceId } = useQuery({
    queryKey: ["eventDetails"],
    queryFn: () => getPreferenceId(),
  });

  console.log(preferenceId);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        marginTop: "50px",
      }}
    >
      <h1>Botão de Pagamento</h1>
      <p>Clique no botão para realizar o pagamento.</p>
      {/* Renderize o botão de pagamento */}
      <div style={{ width: "300px" }}>
       <a href={preferenceId?.data.transactions?.payments[0]?.payment_method?.ticket_url} target="_blank">Pagar com Pix</a>
      </div>
    </div>
  );
};

export default PaymentButton;
