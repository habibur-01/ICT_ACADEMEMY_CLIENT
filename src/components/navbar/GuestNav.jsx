import { Link, useNavigate } from "react-router-dom";
import { Sun, Moon } from "../Icons";

export function GuestNav({ dk, tog }) {
  const navigate = useNavigate();

  return (
    <header>
      <div className="w">
        <div className="lg" onClick={() => navigate("/")}>
          ICT<b>Academy</b>
        </div>
        <div className="nv">
          <Link className="hd" to="/courses">
            কোর্সসমূহ
          </Link>
          <Link to="/login">Login</Link>{" "}
          <button
            className="b s"
            style={{ marginLeft: 14 }}
            onClick={() => navigate("/register")}
          >
            Register
          </button>
          <button
            className="tgl"
            onClick={tog}
            aria-label="Toggle theme"
            title={dk ? "Light mode" : "Dark mode"}
          >
            {dk ? <Sun /> : <Moon />}
          </button>
        </div>
      </div>
    </header>
  );
}
