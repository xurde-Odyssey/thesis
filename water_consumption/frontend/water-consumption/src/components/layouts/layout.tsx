import { Outlet } from "react-router-dom";
import { Navbar } from "./navbar";

export const Layout = () => {
    return (
        <div className="app-shell">
            <Navbar />
            <div className="app-shell__content">
                <Outlet />
            </div>
        </div>
    )
};
