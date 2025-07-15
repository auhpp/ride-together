import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { routes } from '../config/routes';
import { CircularProgress } from '@mui/material';

const AdminRoute = () => {
    const { user, isLoading } = useContext(AuthContext);

    if (isLoading) {
        return <div className=''>
            <CircularProgress color="success" size="3rem" />;
        </div>;
    }

    if (user && user.role.name === "ADMIN") {
        return <Outlet />;
    }

    return <Navigate to={routes.searchTrip} />;
};

export default AdminRoute;