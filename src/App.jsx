import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { Toaster } from './components/ui/toaster';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import Dashboard from './pages/Dashboard';
import Perfil from './pages/Perfil';
import Emergencia from './pages/Emergencia';
import Cracha from './pages/Cracha';
import ProtectedRoute from './components/ProtectedRoute';

const router = createBrowserRouter([
  { path: '/', element: <Landing /> },
  { path: '/login', element: <Login /> },
  { path: '/cadastro', element: <Cadastro /> },
  { 
    path: '/dashboard', 
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    )
  },
  { path: '/perfil/:hmId', element: <Perfil /> },
  { path: '/emergencia/:token', element: <Emergencia /> },
  { 
    path: '/cracha', 
    element: (
      <ProtectedRoute>
        <Cracha />
      </ProtectedRoute>
    )
  },
  { path: '*', element: <Navigate to="/" replace /> },
], {
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true,
  }
});

function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster />
    </>
  );
}

export default App;