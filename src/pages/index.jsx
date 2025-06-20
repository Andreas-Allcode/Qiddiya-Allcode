import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Rooms from "./Rooms";

import Employees from "./Employees";

import Assignments from "./Assignments";

import Maintenance from "./Maintenance";

import Deductions from "./Deductions";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Rooms: Rooms,
    
    Employees: Employees,
    
    Assignments: Assignments,
    
    Maintenance: Maintenance,
    
    Deductions: Deductions,
    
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
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}