import Container from '@mui/material/Container';
import style from "./Register.module.css";
import classNames from "classnames/bind";
import { Avatar, Button, Grid, Link } from '@mui/material';
import logo from "./../../assets/images/logo_blue.png";
import EmailInput from '../../component/EmailInput';
import PasswordInput from '../../component/PasswordInput';
import { routes } from "./../../config/routes";
import { useEffect, useState } from 'react';
import OTPForm from '../../component/OTPForm';
import { useNavigate } from 'react-router-dom';
import { createUser, sendOTPByEmail } from '../../services/userService';
import { CircularProgress } from "@mui/material";
const cn = classNames.bind(style);
export default function Register() {
    const [emailError, setEmailError] = useState("")
    const [passwordError, setPasswordError] = useState("")
    const [confirmPasswordError, setConfirmPasswordError] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [showOtp, setShowOtp] = useState(false)
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false);
    const [otpError, setOtpError] = useState(false)

    const checkPasswordMatch = () => {
        // setConfirmPassword("")
        if ((confirmPassword && password) !== confirmPassword || (password && confirmPassword !== password)) {
            setConfirmPasswordError('Mật khẩu không khớp. ');
        }
        else {
            setConfirmPasswordError("")
        }
    };
    useEffect(() => {
        checkPasswordMatch()
    }, [confirmPassword])
    //Submit
    async function handleFormSubmit() {
        var ok = true;
        if (email == "" || emailError != "" || password == "" || passwordError != "" || confirmPassword == ""
            || confirmPasswordError != "") {
            ok = false;
        }

        if (ok) {
            try {
                setLoading(true)
                const data = await sendOTPByEmail({ email: email, emailType: "REGISTER" })
                console.log("code ", data.code)
                if (data.result) {
                    setShowOtp(true)
                }
            }
            catch (error) {
                if (error.response.data.code == 1006) {
                    setEmailError("Email này đã được sử dụng")
                }
                console.error("Error fetching data:", error);
            }
            finally {
                setLoading(false);
            }
        }
    }

    async function handleSubmitOtp(otp) {
        if (otp != "") {
            try {
                const data = await createUser({ username: email, password: confirmPassword, otp: otp })
                console.log(data.code)
                if (data.code == 201) {
                    navigate(routes.login)
                }
            }
            catch (error) {
                setOtpError(true)
                console.error("Error fetching data:", error);
            }
            finally {
                setLoading(false);
            }
        }
    }
    // if (loading) {
    //     return (
    //         <Grid justifyContent={"center"} alignItems={"center"} >
    //             <CircularProgress color="success" size="3rem" />
    //         </Grid>
    //     )
    // }
    return (
        <>
            <Container maxWidth="sm">
                <div className={cn("main-content")}>
                    {
                        loading ? (
                            <Grid justifyContent={"center"} alignItems={"center"} >
                                <CircularProgress color="success" size="3rem" />
                            </Grid>
                        ) : (
                            <>
                                {
                                    !showOtp && (
                                        <div className={cn("inner-content")}>
                                            <div className={cn("head")}>
                                                <Avatar
                                                    sx={{ width: 100, height: 100 }}
                                                    alt="Remy Sharp" src={logo} />
                                                <div className={cn("title")}>Đăng ký tài khoản</div>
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
                                                            isValidateStrength={true}
                                                        />
                                                    </Grid>
                                                    <Grid size={12}>
                                                        <PasswordInput
                                                            label={"Xác nhận mật khẩu"}
                                                            password={confirmPassword}
                                                            setPassword={setConfirmPassword}
                                                            error={confirmPasswordError}
                                                            setError={setConfirmPasswordError}
                                                            isValidateStrength={false}
                                                        />
                                                    </Grid>
                                                    <Grid size={12}>
                                                        <Button
                                                            onClick={handleFormSubmit}
                                                            style={{ width: "100%", fontSize: 16 }} variant="contained">Đăng ký</Button>
                                                    </Grid>
                                                </Grid>
                                                <Grid container marginTop={1} justifyContent={"flex-end"}>
                                                    <Grid item>
                                                        <Link href={routes.login} variant="body1">
                                                            Đã có tài khoản? Đăng nhập
                                                        </Link>
                                                    </Grid>
                                                </Grid>
                                            </div>
                                        </div>
                                    )
                                }

                                {
                                    showOtp && (
                                        <OTPForm
                                            resend={handleFormSubmit}
                                            submit={handleSubmitOtp}
                                            error={otpError}
                                        />
                                    )
                                }

                            </>
                        )
                    }
                </div>
            </Container>
        </>
    )
}