import { Link, useNavigate } from "react-router-dom";
import { Sun, Moon } from "../Icons";

export function GuestNav({ dk, tog }) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-5 bg-[var(--hd)] text-white backdrop-blur-[10px] shadow-[0_2px_14px_#0003]">
      <div className="max-w-[1120px] mx-auto px-[18px] flex items-center justify-between h-[60px]">
        <div
          className="font-bold text-[21px] cursor-pointer flex items-center gap-2"
          onClick={() => navigate("/")}
        >
          <img
            src="/logo-1.png"
            alt="ICT Academy"
            className="h-8 w-8 object-contain"
          />
          <span>
            ICT<b className="text-[#ff5a55]">Academy</b>
          </span>
        </div>
        <div className="flex items-center">
          <Link
            className="hidden md:inline ml-5 text-[15px] opacity-85 hover:opacity-100 transition-opacity"
            to="/courses"
          >
            কোর্সসমূহ
          </Link>
          <Link
            className="ml-5 text-[15px] opacity-85 hover:opacity-100 transition-opacity"
            to="/login"
          >
            Login
          </Link>
          <button
            className="ml-3.5 bg-[var(--pr)] text-white border-0 rounded-[10px] px-3 py-1.5 text-[13px] font-semibold cursor-pointer"
            onClick={() => navigate("/register")}
          >
            Register
          </button>
          <button
            className="w-[38px] h-[38px] rounded-full border border-[#ffffff33] bg-[#ffffff14] hover:bg-[#ffffff2b] hover:rotate-[20deg] text-white grid place-items-center cursor-pointer ml-[18px] p-0 transition-all duration-200 [&>svg]:animate-[spin_0.45s_ease]"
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
