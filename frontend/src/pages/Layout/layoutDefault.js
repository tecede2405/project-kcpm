import "./style.css";
import Header from '../../components/header';
import SidebarNav from '../../components/navbar';
import FooterBar from '../../components/footer';
import { Outlet } from 'react-router-dom';
import {useState} from "react";
 
function Layout() {
    const [showSidebar, setShowSidebar] = useState(false);

    return(
        <>
        <Header
            sidebarVisible={showSidebar}
            onToggleSidebar={() => setShowSidebar((prev) => !prev)}
        />
        <div className="main-content">
            <SidebarNav visible={showSidebar} onClose={() => setShowSidebar(false)} />
            <main className="main-outlet">
                <Outlet />
            </main>
        </div>
        <FooterBar />
        </>
    )
}

export default Layout;