import { Outlet } from "react-router-dom";
import { AlertToast } from "./AlertToast.jsx";
import { Footer } from "./Footer.jsx";
import { Navbar } from "./Navbar.jsx";

export function Layout() {
  return (
    <>
      <Navbar />
      <AlertToast />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
