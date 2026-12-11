import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Sucess = (message: string) => {
  toast.success(message, {
    position: 'top-right',
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    theme: 'light',
  })
}

export default Sucess