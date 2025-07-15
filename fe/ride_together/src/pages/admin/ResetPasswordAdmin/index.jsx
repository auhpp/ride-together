import style from "./ResetPasswordAdmin.module.css";
import classNames from "classnames/bind";
import { useContext, useEffect, useState } from "react";
import CheckIcon from "@mui/icons-material/Check";
import { Alert, Breadcrumbs, Button, Container, Grid, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { resetPassword } from "../../../services/userService";
import { routes } from "../../../config/routes";
import PasswordInput from "../../../component/PasswordInput";
const cn = classNames.bind(style);


export default function ResetPasswordAdmin() {
    const navigate = useNavigate();
    const [password, setPassword] = useState("")
    const [passwordError, setPasswordError] = useState("")
    const [error, setError] = useState(false)

    const [isShowSuccess, setIsShowSuccess] = useState(false);
    const [isShowError, setIsShowError] = useState(false);

    const [display, setDisplay] = useState({
        password: true,
        newPassword: false
    })

    const [confirmPasswordError, setConfirmPasswordError] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [newPasswordError, setNewPasswordError] = useState("")

    //Check if password is match
    const checkPasswordMatch = () => {
        if (confirmPassword) {
            if ((confirmPassword && newPassword) !== confirmPassword || (newPassword && confirmPassword !== newPassword)) {
                setConfirmPasswordError('Mật khẩu không khớp. ');
            }
            else {
                setConfirmPasswordError("")
            }
        }
    };
    useEffect(() => {
        checkPasswordMatch()
    }, [confirmPassword, newPassword])


    const handleSubmit = async () => {
        if (display.password) {
            const data = await resetPassword({ oldPassword: password })
            if (data.code === 200) {
                if (display.password) {
                    setDisplay(() => ({
                        password: false,
                        newPassword: true
                    }));
                } else {
                    setPassword("")
                }
            } else {
                setPasswordError("Sai mật khẩu");
            }
        }
        else {
            const data = await resetPassword({ oldPassword: password, newPassword: confirmPassword });
            if (data.code === 200) {
                setIsShowSuccess(true);
                setTimeout(() => {
                    navigate(routes.profile.replace(":id", data.result.id), { replace: true });
                }, 2000);
            } else {
                setConfirmPassword("")
                setIsShowSuccess(false)
                setIsShowError(true)
            }
        };
    };


    return (
        <>
            <Container maxWidth="sm">
                <div className={cn("password-page")}>
                    {/* Head */}
                    <div className={cn("head")}>
                        <h2>Đổi mật khẩu</h2>
                        <p className={cn("note")}>Để bảo mật tài khoản, vui lòng không chia sẻ mật khẩu cho người khác</p>
                    </div>
                    {/* Content */}
                    <div className={cn("main-content")}>
                        {/* success alert */}
                        {
                            isShowSuccess && (
                                <Alert
                                    className={cn("alert-success")}
                                    icon={<CheckIcon fontSize="inherit" />} severity="success">
                                    Cập nhật mật khẩu thành công.
                                </Alert>
                            )
                        }{
                            !isShowSuccess && isShowError && (
                                <div className="d-flex justify-content-end">
                                    <Alert sx={{ "marginBottom": 2 }} onClose={() => setIsShowError(false)} severity="error">
                                        Mật khẩu mới không được trùng với mật khẩu cũ!
                                    </Alert>
                                </div>

                            )
                        }
                        {
                            display.password &&
                            (
                                <>
                                    <Grid size={12}>
                                        <PasswordInput
                                            label={"Mật khẩu cũ"}
                                            password={password}
                                            setPassword={setPassword}
                                            error={passwordError}
                                            setError={setPasswordError}
                                            isValidateStrength={false}
                                        />
                                    </Grid>
                                </>
                            )
                        }
                        {
                            display.newPassword && (
                                <>
                                    <Grid size={12}>
                                        <PasswordInput
                                            label={"Mật khẩu"}
                                            password={newPassword}
                                            setPassword={setNewPassword}
                                            error={newPasswordError}
                                            setError={setNewPasswordError}
                                            isValidateStrength={true}
                                        />
                                    </Grid>
                                    <Grid marginTop={1} size={12}>
                                        <PasswordInput
                                            label={"Xác nhận mật khẩu"}
                                            password={confirmPassword}
                                            setPassword={setConfirmPassword}
                                            error={confirmPasswordError}
                                            setError={setConfirmPasswordError}
                                            isValidateStrength={false}
                                        />
                                    </Grid>

                                </>
                            )
                        }

                        {/* submit button */}
                        <Button
                            variant="contained"
                            color="primary"
                            sx={{ width: "100%", marginTop: 1 }}
                            onClick={handleSubmit}
                        >
                            Xác nhận
                        </Button>

                    </div>

                </div >
            </Container>
        </>
    );
}