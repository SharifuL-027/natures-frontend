import { Outlet, ScrollRestoration } from "react-router-dom";
import Navbar from "../navbar/Navbar";
import Footer from "../Footer/Footer";
// import Footer from "../components/common/Footer";

const MainLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF9] text-slate-800">
      
      <Navbar />

      
      <main className="grow">
        <Outlet />
      </main>

   
      <Footer/>

      {/* রাউট চেঞ্জ হলে অটোমেটিক পেজের উপরে স্ক্রল করবে */}
      <ScrollRestoration />
    </div>
  );
};

export default MainLayout;