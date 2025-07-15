import { Navigate, Outlet } from 'react-router-dom';
import { routes } from '../config/routes';
import { AuthContext } from '../context/AuthContext';
import { useContext } from 'react';
import { CircularProgress } from '@mui/material';

const ProtectedRoute = () => {
    const { user, isLoading, token } = useContext(AuthContext);

    if (isLoading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
                <CircularProgress color="success" size="3rem" />
            </div>
        );
    }

    if (!token || !user) {
        return <Navigate to={routes.login} />;
    }

    if (user.role.name === "ADMIN") {
        return <Navigate to={routes.homeAdmin} />;
    }

    return <Outlet />;
};


export default ProtectedRoute;