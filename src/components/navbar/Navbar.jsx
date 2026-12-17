import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { GuestNav } from "./GuestNav";
import { LoggedInNav } from "./LoggedInNav";

export function Navbar() {
  const { user, logout } = useAuth();
  const { dk, tog } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (user) {
    return (
      <LoggedInNav
        user={user}
        dk={dk}
        tog={tog}
        onLogout={handleLogout}
      />
    );
  }

  return <GuestNav dk={dk} tog={tog} />;
}
