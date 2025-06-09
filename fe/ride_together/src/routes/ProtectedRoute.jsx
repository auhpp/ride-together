import { Navigate, Outlet } from 'react-router-dom';
import { routes } from '../config/routes';
import { AuthContext } from '../context/AuthContext';
import { useContext, useEffect, useState } from 'react';

const ProtectedRoute = () => {
    const { token } = useContext(AuthContext);
  
    return (
        token ?
            <Outlet />
            : <Navigate to={routes.login} />
    );
};

export default ProtectedRoute;