import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Public pages
import Home from './pages/Home';
import About from './pages/About';
import Rules from './pages/Rules';
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Fleet from './pages/Fleet';
import Apply from './pages/Apply';
import Contact from './pages/Contact';
import Leaderboards from './pages/Leaderboards';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Protected pages
import Dashboard from './pages/Dashboard';
import Jobs from './pages/dashboard/Jobs';
import NewJob from './pages/dashboard/NewJob';
import DashboardEvents from './pages/dashboard/Events';

// Admin pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminApplications from './pages/admin/Applications';
import AdminJobs from './pages/admin/Jobs';
import AdminEvents from './pages/admin/Events';
import AdminNews from './pages/admin/News';
import AdminFleet from './pages/admin/Fleet';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Public routes */}
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="rules" element={<Rules />} />
          <Route path="news" element={<News />} />
          <Route path="news/:slug" element={<NewsDetail />} />
          <Route path="events" element={<Events />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="fleet" element={<Fleet />} />
          <Route path="apply" element={<Apply />} />
          <Route path="contact" element={<Contact />} />
          <Route path="leaderboards" element={<Leaderboards />} />
          
          {/* Auth routes */}
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          
          {/* Protected routes */}
          <Route
            path="dashboard"
            element={
              <ProtectedRoute requiredRole="applicant">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="dashboard/jobs"
            element={
              <ProtectedRoute requiredRole="driver">
                <Jobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="dashboard/jobs/new"
            element={
              <ProtectedRoute requiredRole="driver">
                <NewJob />
              </ProtectedRoute>
            }
          />
          <Route
            path="dashboard/events"
            element={
              <ProtectedRoute requiredRole="driver">
                <DashboardEvents />
              </ProtectedRoute>
            }
          />
        </Route>
        
        {/* Admin routes */}
        <Route
          path="admin"
          element={
            <ProtectedRoute requiredRole="staff">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="applications" element={<AdminApplications />} />
          <Route path="jobs" element={<AdminJobs />} />
          <Route path="events" element={<AdminEvents />} />
          <Route path="news" element={<AdminNews />} />
          <Route path="fleet" element={<AdminFleet />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;