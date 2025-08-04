import Container from '@mui/material/Container';
import style from "./Login.module.css";
import classNames from "classnames/bind";
import { Alert, Avatar, Button, CircularProgress, Grid, Link } from '@mui/material';
import logo from "./../../assets/images/logo_blue.png";
import EmailInput from '../../component/EmailInput';
import PasswordInput from '../../component/PasswordInput';
import { routes } from "./../../config/routes";
import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
const cn = classNames.bind(style);

export default function Login() {
    const [emailError, setEmailError] = useState("")
    const [passwordError, setPasswordError] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false)
    const { loginAction, token, user, isLoading } = useContext(AuthContext);
    //handle authentication
    async function handleSubmit() {
        const ok = await loginAction(email, password);
        if (ok == false) {
            setError(true);
            refreshFormLogin();
            return;
        }
    }
    useEffect(() => {
        if (token && user && !isLoading) {
            user.role.name !== "ADMIN" ?
                navigate(routes.searchTrip, { replace: true })
                :
                navigate(routes.homeAdmin, { replace: true })
        };
    }, [token, user, isLoading]);

    //Refresh login form
    const refreshFormLogin = () => {
        setEmail("")
        setPassword("")
    }

    return (
        <>
            <div className={cn('contain')}>
                <Container maxWidth="sm">
                    <div className={cn("main-content")}>
                        {
                            loading ? (
                                <Grid justifyContent={"center"} alignItems={"center"} >
                                    <CircularProgress color="success" size="3rem" />
                                </Grid>
                            ) : (
                                <div className={cn("inner-content")}>
                                    <div className={cn("head")}>
                                        <Avatar
                                            sx={{ width: 100, height: 100 }}
                                            alt="Remy Sharp" src={logo} />
                                        <div className={cn("title")}>Đăng nhập tài khoản</div>
                                        {
                                            error && (
                                                <Grid size={12}>
                                                    <Alert severity="error"
                                                        style={{ fontSize: "14px" }}
                                                    >Email hoặc mật khẩu không đúng</Alert>
                                                </Grid>
                                            )
                                        }
                                    </div>
                                    <div className={cn("content")}>
                                        <Grid container spacing={2}>
                                            <Grid size={12}>
                                                <EmailInput
                                                    email={email}
                                                    setEmail={setEmail}
                                                    error={emailError}
                                                    setError={setEmailError}
                                                />
                                            </Grid>
                                            <Grid size={12}>
                                                <PasswordInput
                                                    label={"Mật khẩu"}
                                                    password={password}
                                                    setPassword={setPassword}
                                                    error={passwordError}
                                                    setError={setPasswordError}
                                                    isValidateStrength={false}
                                                />
                                            </Grid>
                                            <Grid size={12}>
                                                <Button
                                                    onClick={handleSubmit}
                                                    style={{ width: "100%", fontSize: 16 }} variant="contained">Đăng nhập</Button>
                                            </Grid>
                                        </Grid>
                                        <Grid container marginTop={1} justifyContent={"space-between"}>
                                            <Grid item>
                                                <Link href={routes.resetPassword} variant="body1">
                                                    Quên mật khẩu?
                                                </Link>
                                            </Grid>
                                            <Grid item>
                                                <Link href={routes.register} variant="body1">
                                                    Chưa có tài khoản? Đăng ký
                                                </Link>
                                            </Grid>
                                        </Grid>
                                    </div>
                                </div>
                            )
                        }
                    </div>
                </Container>
            </div>
        </>
    )
}