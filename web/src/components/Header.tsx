import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import { LogOutIcon, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { ToastContainer } from "react-toastify";
import { useRegister } from "../api/register";
import { Cart } from "./Cart";

type UserData = {
  name: string;
  email: string;
  avatarUrl: string;
  sub: string;
  iat: number;
};

export function Header() {
  const { login } = useRegister();
  const [userData, setUserData] = useState<UserData>();
  const [open, setOpen] = useState(false);

  const token = Cookies.get("token");
  if (token) {
    const decoded = jwtDecode<UserData>(token);
    setUserData(decoded);
  }

  const setOpenClose = () => {
    setOpen(!open);
    console.log(open);
  };

  const logOut = () => {
    Cookies.remove("token");
    setUserData(undefined);
    window.location.reload();
  };

  return (
    <div>
      <ToastContainer />
      <div className="flex justify-between items-center p-4 bg-indigo-400 w-full">
        <p className="text-slate-100 text-lg">Afetos e Memórias</p>
        <div className="flex gap-10">
          <div onClick={setOpenClose}>
            <ShoppingCart color="white" className="cursor-pointer" />
          </div>
          {open ? (
            <div className="fixed inset-0 z-50 flex justify-center items-center bg-black/50">
              <Cart onClose={setOpenClose} />
            </div>
          ) : null}
          {token ? (
            <>
              <div className="text-slate-100 text-lg cursor-pointer hover:scale-105">
                {userData?.name}
              </div>
              <div onClick={logOut} className="cursor-pointer">
                {<LogOutIcon className="text-red-300" />}
              </div>
            </>
          ) : (
            <button
              className="text-slate-100 text-lg cursor-pointer hover:scale-105 "
              onClick={() => login()}
            >
              Entrar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
