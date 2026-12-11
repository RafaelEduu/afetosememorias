import { useSearchParams } from "react-router-dom";

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  if (token) {
    const tokenAge = 60 * 60 * 24 * 30;
    document.cookie = `token=${token}; ${tokenAge} path=/`;
    const url = new URL(window.location.href);
    url.searchParams.delete("token");
    window.location.href = 'http://localhost:5173/';

  }

  return (
    <div>
      <h1>Login Page</h1>
    </div>
  );
}
