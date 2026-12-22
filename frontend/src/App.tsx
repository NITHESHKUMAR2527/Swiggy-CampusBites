
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppShell } from './components/AppShell';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { CreateGroupPage } from './pages/CreateGroupPage';
import { JoinGroupPage } from './pages/JoinGroupPage';
import { GroupRoomPage } from './pages/GroupRoomPage';
import { RestaurantsPage } from './pages/RestaurantsPage';
import { RestaurantMenuPage } from './pages/RestaurantMenuPage';
import { SmartBiteAiPage } from './pages/SmartBiteAiPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { RewardsPage } from './pages/RewardsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminAnalyticsPage } from './pages/AdminAnalyticsPage';

export default function App() {
  return (
    <BrowserRouter basename="/Swiggy-CampusBites">
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/groups/create" element={<CreateGroupPage />} />
              <Route path="/groups/join" element={<JoinGroupPage />} />
              <Route path="/groups/:id" element={<GroupRoomPage />} />
              <Route path="/restaurants" element={<RestaurantsPage />} />
              <Route path="/restaurants/:id" element={<RestaurantMenuPage />} />
              <Route path="/ai" element={<SmartBiteAiPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/orders/:id" element={<OrderTrackingPage />} />
              <Route path="/rewards" element={<RewardsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin" element={<AdminAnalyticsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
