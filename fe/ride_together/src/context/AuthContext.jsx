import { createContext, useState, useEffect } from 'react';
import { authenticate, logout } from '../services/authenticationService';
import { useNavigate } from 'react-router-dom';
import { routes } from '../config/routes';
import { getMyInfo } from '../services/userService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem("access_token") || "");
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    //Handling login
    const loginAction = async (email, password) => {
        try {
            const data = await authenticate({ username: email, password });
            if (data.code === 200) {
                localStorage.setItem('access_token', data.result.accessToken);
                setToken(data.result.accessToken);
                return true;
            }
            else if (data.code == 1005) {
                alert("Tài khoản đã bị khóa!")
            }
            else {
                return false;
            }
        } catch (error) {
            console.log(error)
            return false;
        }
    };

    //Handling logout
    const logoutAction = async () => {
        const data = await logout()
        if (data.code == 200) {
            setToken("")
            setUser(null);
            localStorage.removeItem("access_token")
            navigate(routes.login, { replace: true })
        }
    }

    //Handling receive current user info
    useEffect(() => {
        if (!token) {
            setUser(null);
            setIsLoading(false);
            return;
        }

        (async () => {
            try {
                const data = await getMyInfo();
                if (data.code === 200) {
                    setUser(data.result);
                } else {
                    console.warn("Invalid token or user session expired.");
                    logoutAction();
                }
            } catch (error) {
                console.error("Error fetching user info:", error);
            } finally {
                setIsLoading(false);
            }
        })();
    }, [token]);


    return (
        <AuthContext.Provider value={{ logoutAction, loginAction, user, token, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};