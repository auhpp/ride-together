import style from "./ForgetPassword.module.css";
import classNames from "classnames/bind";
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useNavigate } from "react-router-dom";

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useEffect, useState } from "react";
import EmailInput from "../../component/EmailInput";
import NumberInput from "../../component/NumberInput";
import PasswordInput from "../../component/PasswordInput";
import { Alert, CircularProgress, Container, Grid } from "@mui/material";
import OTPForm from "../../component/OTPForm";
import { forgetPassword, resetPassword, sendOTPByEmail } from "../../services/userService";
import { validateOTP } from "../../services/OTPService";
import { routes } from "./../../config/routes";
const cn = classNames.bind(style);

export default function ForgetPassword() {
    const [display, setDisplay] = useState({
        email: true,
        otp: false,
        inputPassword: false
    })
    const [emailError, setEmailError] = useState("")
    const [passwordError, setPasswordError] = useState("")
    const [confirmPasswordError, setConfirmPasswordError] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false);
    const [otpError, setOtpError] = useState(false)
    const [emailShowError, setEmailShowError] = useState(false);
    const [otp, setOtp] = useState();

    //Check if password matches 
    const checkPasswordMatch = () => {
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

    //Send Otp by email
    async function handleSubmitSendEmail() {
        var ok = true;
        if (email == "" || emailError != "") {
            ok = false;
        }
        if (ok) {
            try {
                setLoading(true)
                const data = await sendOTPByEmail({ email: email, emailType: "FORGET_PASSWORD" })
                console.log("code ", data.code)
                if (data.result) {
                    setDisplay(prev => ({
                        ...prev,
                        email: false,
                        otp: true
                    }))
                }
            }
            catch (error) {
                if (error.response.data.code == 1001) {
                    setEmailShowError(true)
                }
                console.error("Error fetching data:", error);
            }
            finally {
                setLoading(false);
            }
        }
    }

    //Check if OTP code is correct
    async function handleSubmitOtp(otp) {
        try {
            if (otp != "") {
                setLoading(true)
                const data = await validateOTP({ key: "FORGET_PASSWORD_" + email, otp: otp })
                console.log(data.result)
                if (data.result) {
                    setDisplay(prev => ({
                        ...prev,
                        email: false,
                        otp: false,
                        inputPassword: true
                    }))
                    setOtp(otp)
                }
                else {
                    setOtpError(true)
                }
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

    //handle password change
    async function handleSubmitResetPassword() {
        var ok = true;
        if (password == "" || passwordError != "" || confirmPassword == "" || confirmPasswordError != "") {
            ok = false;
        }
        console.log("ok ", ok)
        if (ok) {
            try {
                setLoading(true)
                const data = await forgetPassword({
                    key: email, newPassword: confirmPassword,
                    otp: otp
                })
                console.log(data.result)
                if (data.code == 200) {
                    navigate(routes.login)
                }
            }
            catch (error) {
                console.error("Error fetching data:", error);
            }

        }
    }
    return (
        <>
            <div className={cn("contain")}>
                <Container maxWidth="sm">
                    <div className={cn("main-content")}>
                        {
                            loading ? (
                                <Grid justifyContent={"center"} alignItems={"center"} >
                                    <CircularProgress color="success" size="3rem" />
                                </Grid>
                            ) : (
                                <div className={cn("inner-content")}>
                                    {
                                        display.email &&
                                        <Card sx={{ minWidth: 460, padding: 2 }} className="p-2" >
                                            <CardContent>
                                                <Grid marginBottom={1} container alignItems={"center"} spacing={1}>
                                                    <Grid size={1}>
                                                        <div onClick={() => navigate(-1)} className={cn("back-previous-page")}>
                                                            <ArrowBackIcon style={{ fontSize: "26px" }} />
                                                        </div>
                                                    </Grid>
                                                    <Grid size={11}>
                                                        <Typography textAlign={"center"}
                                                            style={{ fontSize: "22px" }}
                                                        >
                                                            Đặt lại mật khẩu
                                                        </Typography>
                                                    </Grid>
                                                    {

                                                        emailShowError && (
                                                            <Grid size={12}>
                                                                <Alert severity="error"
                                                                    style={{ fontSize: "14px" }}
                                                                >Email không tồn tại trong hệ thống</Alert>
                                                            </Grid>
                                                        )
                                                    }
                                                </Grid>
                                                <div className="input mt-4">
                                                    <EmailInput
                                                        email={email}
                                                        setEmail={setEmail}
                                                        error={emailError}
                                                        setError={setEmailError}
                                                    />
                                                </div>
                                            </CardContent>
                                            <CardActions style={{ paddingInline: 16 }}>
                                                <Button
                                                    disabled={email ? false : true}
                                                    onClick={() => handleSubmitSendEmail()}
                                                    className="col text-center"
                                                    variant="contained"
                                                    color="primary" size="large"
                                                    style={{ width: "100%" }}
                                                >
                                                    Tiếp theo
                                                </Button>
                                            </CardActions>
                                        </Card>
                                    }
                                    {
                                        display.otp &&
                                        <OTPForm
                                            resend={handleSubmitSendEmail}
                                            submit={handleSubmitOtp}
                                            error={otpError}
                                        />
                                    }
                                    {
                                        display.inputPassword &&
                                        <Card sx={{ width: 460, padding: 2 }} className="p-2" >
                                            <CardContent>
                                                <Grid marginBottom={1} container alignItems={"center"} spacing={1}>
                                                    <Grid size={1}>
                                                        <div onClick={() => navigate(-1)} className={cn("back-previous-page")}>
                                                            <ArrowBackIcon style={{ fontSize: "26px" }} />
                                                        </div>
                                                    </Grid>
                                                    <Grid size={11}>
                                                        <Typography textAlign={"center"}
                                                            style={{ fontSize: "22px" }}
                                                        >
                                                            Nhập mật khẩu mới
                                                        </Typography>
                                                    </Grid>
                                                </Grid>
                                                <div className="input mt-4">
                                                    <Grid container spacing={2}>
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
                                                    </Grid>
                                                </div>
                                            </CardContent>
                                            <CardActions className="ms-2 me-2 d-flex justify-content-center">
                                                <Button

                                                    onClick={handleSubmitResetPassword}
                                                    className="col text-center"
                                                    variant="contained"
                                                    color="primary" size="large"
                                                    style={{ width: "100%" }}
                                                >
                                                    Xác nhận
                                                </Button>
                                            </CardActions>
                                        </Card>
                                    }
                                </div>
                            )
                        }
                    </div>
                </Container >
            </div>
        </>
    );
}