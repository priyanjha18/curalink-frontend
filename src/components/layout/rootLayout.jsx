import NavBar from "../navbar/navbar";
import { Outlet } from "react-router-dom";
import { useLocation } from "react-router-dom";
import FloatingButtons from "../navbar/floatingButton";

/* 
rootlayout.jsx
-THis is the 'master layout of your entire app.
-THink of it like a frame that wraps around all your pages
-navbaar Stays Constant ,pages(Like Landing or Dashboard) load inside 
*/

export default function RootLayout(){
     const location=useLocation()
     const isHome=location.pathname==="/"
    return (
         // 🧩 Overall wrapper for the entire app layout
    // 'min-h-screen' makes sure it always fills the full height of the viewport
    // 'bg-background' and 'text-foreground' use ShadCN color tokens (they adapt to dark/light mode)
    // 'relative' lets us position child elements (like the fixed navbar) properly
    <div className="min-h-screen bg-background text-foreground relative">
     {/* 🧭 Navbar: always visible and fixed at the top */}
      {/* It sits outside <main> so it doesn’t rerender every time you switch routes */}
      {isHome ? <FloatingButtons></FloatingButtons>:<NavBar />}

      {/* 📄 Main content area */}
         {/* <Outlet /> is a React Router special component.
          It acts as a placeholder — when the user visits "/", "/dashboard", or any route,
          React Router automatically renders that route’s component right here. */}
          <main className={isHome ? "pt-0" : "pt-0"}>
            <Outlet></Outlet>
          </main>


    </div>)
    
         }