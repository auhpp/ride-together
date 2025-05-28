import { Alert, Button, Card, CardActions, CardContent, Grid, Typography } from "@mui/material";
import NumberInput from "../NumberInput";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

export default function OTPForm({
    submit, resend, error
}) {
    const navigate = useNavigate()
    const [otp, setOtp] = useState("");
    return (
        <>
            <Card sx={{ minWidth: 460, padding: 2 }} className="p-2" >
                <CardContent>
                    <Grid marginBottom={1} container alignItems={"center"} spacing={1}>
                        <Grid size={1}>
                            <div onClick={() => navigate(-1)} className="back-previous-page">
                                <ArrowBackIcon style={{ fontSize: "26px" }} />
                            </div>
                        </Grid>
                        <Grid size={11}>
                            <Typography textAlign={"center"}
                                style={{ fontSize: "22px" }}
                            >
                                Nhập mã OTP
                            </Typography>
                        </Grid>
                        {

                        }
                        {
                            error && (
                                <Grid size={12}>
                                    <Alert severity="error"
                                    style={{fontSize: "14px"}}
                                    >Sai mã OTP</Alert>
                                </Grid>
                            )
                        }
                    </Grid>
                    <div className="input mt-4">
                        <NumberInput
                            number={otp}
                            setNumber={setOtp}
                        />
                        <div className="d-flex justify-content-between mt-1">
                            {/* {otpError && (<span className={cn("text-danger")}>{otpError}</span>)} */}
                            {

                                <Typography textAlign={"start"}
                                    style={{ fontSize: "16px", marginTop: 2, cursor: "pointer" }}
                                    color="primary"
                                    onClick={() => {
                                        resend()

                                    }}
                                >
                                    Gửi lại mã OTP?
                                </Typography>

                            }
                        </div>
                    </div>
                </CardContent>
                <CardActions className="ms-2 me-2 d-flex justify-content-center">
                    <Button
                        onClick={() => submit(otp)}
                        className="col text-center"
                        variant="contained"
                        color="primary" size="large"
                        style={{ width: "100%" }}
                    >
                        Xác nhận
                    </Button>
                </CardActions>
            </Card>
        </>
    )
}