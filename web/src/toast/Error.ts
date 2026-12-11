import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Error = (message: string | undefined) => {
  toast.error(message, {
    position: 'top-right',
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    theme: 'colored',
  })
}

export default Error