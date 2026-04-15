import { Outlet, useLocation } from "react-router-dom";
import "./App.css";
import Header from "./Component/Header";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <div className="min-h-screen text-slate-900">
      {/* Fixed Header — sits above everything */}
      <Header />

      {/* 
        On the home page: NO top spacer — Hero is full-viewport and overlaps header intentionally.
        On all other pages: add h-16 spacer so content starts below the fixed header.
      */}
      {!isHome && <div className="h-16" />}

      <main className="w-full">
        <Outlet />
      </main>

      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </div>
  );
}

export default App;
