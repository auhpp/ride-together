import { Button, Grid, Typography } from "@mui/material";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import style from "./ResultBoking.module.css";
import classNames from "classnames/bind";
import TaskIcon from '@mui/icons-material/Task';
import SearchIcon from '@mui/icons-material/Search';
import { useLocation, useNavigate } from "react-router-dom";
import CancelIcon from '@mui/icons-material/Cancel';
import { routes } from "../../config/routes";
const cn = classNames.bind(style);
export default function ResultBooking() {
    const location = useLocation();
    const result = location.pathname.substring(location.pathname.lastIndexOf("/") + 1)
    const ridePostId = location.state?.ridePostId;
    const navigate = useNavigate()
    return (
        <>
            <Grid container justifyContent={"center"} alignItems={"center"}>
                <Grid maxWidth={"sm"}
                    justifyContent={"center"}
                    alignContent={"center"}
                    textAlign={"center"}
                    className={cn("result-box")}>
                    {
                        result == "success" ?
                            <CheckCircleIcon className={cn("result-icon", "success")} />
                            : <CancelIcon className={cn("result-icon", "fail")} />
                    }
                    {
                        result == "success" ?
                            <Typography
                                className={cn("title", "success")}>Thành công</Typography>
                            : <Typography
                                className={cn("title", "fail")}>Thất bại</Typography>
                    }
                    {
                        result == "success" ?
                            (
                                <>
                                    <Typography className={cn("sub-title", "success")}>Bạn đã đặt chuyến đi thành công</Typography>
                                    <Grid container spacing={1} marginTop={2}>
                                        <Button variant="contained" color="success"
                                            onClick={() => navigate(routes.trip)}
                                        >
                                            <TaskIcon style={{ "marginRight": "4px" }} />
                                            <span>
                                                Xem chuyến đã đặt
                                            </span>
                                        </Button>
                                        <Button
                                            onClick={() => navigate(routes.searchTrip, { replace: true })}
                                            variant="contained" color="warning">
                                            <SearchIcon style={{ "marginRight": "4px" }} />
                                            <span>
                                                Tiếp tục tìm chuyến
                                            </span>
                                        </Button>
                                    </Grid>
                                </>
                            ) : (
                                <>
                                    <Typography className={cn("sub-title", "success")}>Bạn đã đặt chuyến đi thất bại</Typography>
                                    <Button style={{ marginTop: "6px" }}
                                        onClick={() => navigate(routes.ridePostDetail.replace(":id", ridePostId),
                                            { replace: true })}
                                        variant="contained" color="error">Đặt lại</Button>
                                </>
                            )
                    }
                </Grid>
            </Grid>
        </>
    )
}