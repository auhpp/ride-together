import { useLocation, useNavigate } from "react-router-dom"
import CreateRideRequestForm from "../../component/CreateRideRequestForm";
import { Container, Grid, Typography } from "@mui/material";
import style from "./CreateRideRequest.module.css"
import classNames from "classnames/bind";
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';

const cn = classNames.bind(style)

export default function CreateRideRequest() {
    const location = useLocation();
    var rideRequest = location.state?.rideRequest
    const navigate = useNavigate()
    return (
        <>
            <Container maxWidth="md" sx={{ padding: 4 }}>
                <Grid size={12} textAlign="center" marginBottom={2}>
                    <Typography variant="h5" fontWeight="bold" display="flex" alignItems="center" justifyContent="center" gap={1}>
                        <DirectionsCarIcon color="primary" />
                        Đăng bài tìm tài xế
                    </Typography>
                    <Typography variant="body2" color="error">
                        Vui lòng để lại thông tin tin để các tài xế liên hệ với bạn
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                        Nhập điểm đón, điểm đến, ngày khởi hành và số ghế cần để đăng bài tìm tài xế
                    </Typography>
                </Grid>
                <CreateRideRequestForm
                    rideRequest={rideRequest}
                />
            </Container>

        </>
    )
}