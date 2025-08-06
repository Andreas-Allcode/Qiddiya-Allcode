import Layout from "./Layout.jsx";
import { AuthWrapper } from "@/components/AuthWrapper";

import Dashboard from "./Dashboard";

import Rooms from "./Rooms";

import Employees from "./Employees";

import Assignments from "./Assignments";

import Maintenance from "./Maintenance";

import Deductions from "./Deductions";

import Settings from "./Settings";

import Welcome from "./welcome";

import Dashboard2 from "./dashboard";

import Meals from "./Meals";

import Transportation from "./Transportation";

import Announcements from "./Announcements";

import Housing from "./Housing";

import Announcements2 from "./announcements";

import TransferRequests from "./TransferRequests";

import UserActivity from "./UserActivity";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Rooms: Rooms,
    
    Employees: Employees,
    
    Assignments: Assignments,
    
    Maintenance: Maintenance,
    
    Deductions: Deductions,
    
    Settings: Settings,
    
    Welcome: Welcome,
    
    Dashboard2: Dashboard2,
    
    Meals: Meals,
    
    Transportation: Transportation,
    
    Announcements: Announcements,
    
    Housing: Housing,
    
    Announcements2: Announcements2,
    
    TransferRequests: TransferRequests,
    
    UserActivity: UserActivity,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Rooms" element={<Rooms />} />
                
                <Route path="/Employees" element={<Employees />} />
                
                <Route path="/Assignments" element={<Assignments />} />
                
                <Route path="/Maintenance" element={<Maintenance />} />
                
                <Route path="/Deductions" element={<Deductions />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/welcome" element={<Welcome />} />
                
                <Route path="/dashboard" element={<Dashboard2 />} />
                
                <Route path="/Meals" element={<Meals />} />
                
                <Route path="/Transportation" element={<Transportation />} />
                
                <Route path="/Announcements" element={<Announcements />} />
                
                <Route path="/Housing" element={<Housing />} />
                
                <Route path="/announcements" element={<Announcements2 />} />
                
                <Route path="/TransferRequests" element={<TransferRequests />} />
                
                <Route path="/UserActivity" element={<UserActivity />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <AuthWrapper>
                <PagesContent />
            </AuthWrapper>
        </Router>
    );
}