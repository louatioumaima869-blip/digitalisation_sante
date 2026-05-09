import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_LABELS = {
  ADMINISTRATEUR_CENTRAL: 'Administrateur_Central',
  DECIDEUR: 'Décideur_Stratégique',
  CORRESPONDANT_INFORMATIQUE: 'Correspondant_Informatique',
  CHEF_DE_PROJET: 'Chef de Projet',
  COORDINATEUR_REGIONAL: 'Coordinateur_Régional',
  RESPONSABLE_mission: 'Responsable_Mission',
  GESTIONNAIRE_FINANCIERE:'GESTIONNAIRE_FINANCIERE',
  GESTIONNAIRE_DE_PROGRAMME :'GESTIONNAIRE_DE_PROGRAMME',
};

const PAGE_TITLES = {
  '/dashboard': 'Tableau de bord',
  '/propositions': 'Propositions de besoins',
  '/arbitrage': 'Arbitrage',
  '/axes': 'Axes Politiques',
  '/programmes': 'Programmes annuels',
  '/budget': 'budget ',
  '/notification': 'notification ',
  '/dependance': 'dependance ',
  '/report': 'report',
  '/projets': 'Projets',
  '/missions': 'Missions & Tâches',
  '/structures': 'Structures sanitaires',
  '/chaine-critique': 'Chaîne critique',
  '/users': 'Gestion des utilisateurs',
  '/logiciel': 'logiciel',
  '/module': 'module',
  '/sanitary': 'sanitary',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'Digitalisation Santé';

  const navItems = [
    { to: '/propositions', icon: '📝', label: 'Propositions', roles: ['CORRESPONDANT_INFORMATIQUE', 'ADMINISTRATEUR_CENTRAL', 'DECIDEUR'] },
    { to: '/arbitrage', icon: '⚖️', label: 'Arbitrage', roles: ['DECIDEUR', 'ADMINISTRATEUR_CENTRAL'] },
    { to: '/axes', icon: '🎯', label: 'Axes Politiques', roles: ['DECIDEUR', 'ADMINISTRATEUR_CENTRAL', 'RESPONSABLE_MISSION'] },
    { to: '/programmes', icon: '📅', label: 'Programmes', roles: ['ADMINISTRATEUR_CENTRAL', 'CHEF_DE_PROJET', 'RESPONSABLE_MISSION', 'COORDINATEUR_REGIONAL'] },
    { to: '/projets', icon: '🏗️', label: 'Projets' },
    { to: '/chaine-critique', icon: '🔗', label: 'Chaîne critique' },
    { to: '/structures', icon: '🏥', label: 'Structures sanitaires' },
    { to: '/users', icon: '👥', label: 'Utilisateurs', roles: ['ADMINISTRATEUR_CENTRAL'] },
    
    { to: '/report', icon: '👥', label: 'report', roles: ['ADMINISTRATEUR_CENTRAL'] },
    { to: '/budget', icon: '👥', label: 'budget', roles: ['ADMINISTRATEUR_CENTRAL'] },
    { to: '/dependance', icon: '👥', label: 'dependance', roles: ['ADMINISTRATEUR_CENTRAL'] },
    {to: '/',icon: '📊',label: 'Tableau de bord',roles: ['DECIDEUR','ADMINISTRATEUR_CENTRAL','GESTIONNAIRE_PROGRAMME']},
        {to: '/logiciels',icon: '💻',label: 'Logiciels',roles: ['DECIDEUR','ADMINISTRATEUR_CENTRAL','GESTIONNAIRE_PROGRAMME' ]},
{to: '/modules',icon: '🧩',label: 'Modules',roles: ['DECIDEUR','ADMINISTRATEUR_CENTRAL','GESTIONNAIRE_PROGRAMME']},

  {to: '/sanitary',icon: '🏥',label: 'Référentiel sanitaire', roles: ['ADMINISTRATEUR_CENTRAL'] },
{ to: '/axes-strategiques',icon: '🎯',label: 'Axes stratégiques',roles: ['DECIDEUR','ADMINISTRATEUR_CENTRAL','GESTIONNAIRE_PROGRAMME'] },
  {to: '/ics',icon: '📈',label: 'Indicateur ICS',roles: ['DECIDEUR','ADMINISTRATEUR_CENTRAL','GESTIONNAIRE_PROGRAMME']},
   {to: '/validation',icon: '✅', label: 'Validation',roles: ['GESTIONNAIRE_PROGRAMME']},
    
  ];

  const visibleItems = navItems.filter(item => !item.roles || item.roles.includes(user?.role));

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span>🏥</span> Digitalisation<br />Structures Sanitaires
        </div>
        <nav className="sidebar-nav">
          {visibleItems.map(item => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">Module 1–2 • v1.0.0</div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div className="topbar-title">{title}</div>
          <div className="topbar-user">
            <span className="text-muted text-sm">{ROLE_LABELS[user?.role]}</span>
            <div className="user-avatar">{user?.prenom?.[0]}{user?.nom?.[0]}</div>
            <span className="font-bold text-sm">{user?.prenom} {user?.nom}</span>
            <button className="btn btn-secondary btn-sm" onClick={logout}>Déconnexion</button>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
