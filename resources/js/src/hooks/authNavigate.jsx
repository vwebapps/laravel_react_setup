import { useNavigate } from "react-router";

export function authNavigate(prefix = "auth") {
  const navigate = useNavigate();

  return (path, options) => {
    const cleanPath = path.replace(/^\/+/, "");
    navigate(`/${prefix}/${cleanPath}`, options);
  };
}