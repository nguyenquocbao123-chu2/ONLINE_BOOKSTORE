
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function StoreLayout() {
    return (
        <div className="store-app">

            <Navbar />

            <div className="store-content">
                <Outlet />
            </div>

            <Footer />

        </div>
    );
}

export default StoreLayout;
