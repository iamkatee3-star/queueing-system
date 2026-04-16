import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Welcome from './pages/user/Welcome';
import TransactionSelect from './pages/user/TransactionSelect';
import QueueResult from './pages/user/QueueResult';
import DisplayBoard from './pages/display/DisplayBoard';
import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import QueueList from './pages/admin/QueueList';
import SortNumber from './pages/admin/SortNumber';
import Reports from './pages/admin/Reports';
import Settings from './pages/admin/Settings';
import SettingsCounters from './pages/admin/SettingsCounters';
import SettingsTransactions from './pages/admin/SettingsTransactions';
import SettingsReset from './pages/admin/SettingsReset';
import SettingsUser from './pages/admin/SettingsUser';


function PrivateRoute({ children }) {
  return localStorage.getItem('adminAuth') === 'true'
    ? children
    : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/select" element={<TransactionSelect />} />
        <Route path="/result" element={<QueueResult />} />
        <Route path="/display" element={<DisplayBoard />} />

        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin/login" element={<Login />} />
        <Route
          path="/admin/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/queue-list"
          element={
            <PrivateRoute>
              <QueueList />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/sort-number"
          element={
            <PrivateRoute>
              <SortNumber />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <PrivateRoute>
              <Reports />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <PrivateRoute>
              <Settings />
            </PrivateRoute>
          }
        />
          <Route
  path="/admin/settings/counters"
  element={
    <PrivateRoute>
      <SettingsCounters />
    </PrivateRoute>
  }
/>

<Route
  path="/admin/settings/transactions"
  element={
    <PrivateRoute>
      <SettingsTransactions />
    </PrivateRoute>
  }
/>

<Route
  path="/admin/settings/reset"
  element={
    <PrivateRoute>
      <SettingsReset />
    </PrivateRoute>
  }
/>

<Route
  path="/admin/settings/user"
  element={
    <PrivateRoute>
      <SettingsUser />
    </PrivateRoute>
  }
/>
      </Routes>
    </BrowserRouter>
  );
}