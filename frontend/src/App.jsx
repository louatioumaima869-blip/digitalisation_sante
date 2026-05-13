import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Programmes from './pages/programmes.jsx';
import Login from './pages/login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Propositions from "./pages/propositions.jsx";
import Arbitrage from './pages/arbitrage.jsx';
import AxePolitique from "./pages/axePolitique.jsx";
import Projets from './pages/projets.jsx';
import Structures from './pages/structures.jsx';
import ChaineCritique from './pages/ChaineCritique.jsx';
import Users from './pages/users.jsx';
import Budget from './pages/budget.jsx';
import Register from './pages/register.jsx';
import Report from './pages/report.jsx';
import Dependance from './pages/dependance.jsx';
import Notification from './pages/notification.jsx';
import Logiciel from './pages/Logiciels.jsx';
import Module from './pages/Modules.jsx';
import Sanitary from './pages/SanitaryEntities.jsx';
import ISCIndicateur from './pages/ISCIndicateur.jsx';
import Modules from './pages/Modules.jsx';
// import dependanceModule from './pages/dependanceModule.jsx';



// function App() {
//     const [refresh, setRefresh] = useState(false);

//     return (
//         <div>
//             <h1>Module 3 - Gestion des Référentiels</h1>
//             {/* <LogicielForm onAdded={() => setRefresh(!refresh)} />
//             <LogicielList key={refresh} /> */}
//         </div>
//     );
// }




const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" style={{ marginTop: 80 }} />;
  return user ? children : <Navigate to="/login" replace />;
};
// function App() {
//     const [refresh, setRefresh] = useState(false);

//     return (
//         <div>
//             <h1>Module 3 - Gestion des Référentiels</h1>
//             <LogicielForm onAdded={() => setRefresh(!refresh)} />
//             <LogicielList key={refresh} />
//         </div>
//     );
// }
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="propositions" element={<Propositions />} />
            <Route path="arbitrage" element={<Arbitrage />} />
            <Route path="axes" element={<AxePolitique />} />
            <Route path="programmes" element={<Programmes />} />
            <Route path="projets" element={<Projets />} />
            <Route path="structures" element={<Structures />} />
            <Route path="chaine-critique" element={<ChaineCritique />} />
            <Route path="users" element={<Users />} />
            <Route path="budget" element={<Budget />} />
            <Route path="notification" element={<Users />} /> 
            <Route path="report" element={<Report />} />
            <Route path="dependance" element={<Dependance />} />
            <Route path="logiciels" element={<Logiciel />} />
            <Route path="modules" element={<Modules />} />
            <Route path="sanitary" element={<Sanitary />} />
            {/* <Route path="dependanceModule" element={<dependanceModule />} /> */}
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
