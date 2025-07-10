import { Container, Grid } from "@mui/material";
import style from "./CreateRidePost.module.css";
import classNames from "classnames/bind";
import CreateRidePostForm from "../../component/CreateRidePostForm";
import { useLocation, useNavigate } from "react-router-dom";
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import Map from "../../component/Map";
const cn = classNames.bind(style);

export default function CreateRidePost() {
    const navigate = useNavigate()
    const location = useLocation()
    const ridePost = location.state?.ridePost
    return (
        <>
            <Container
                style={{ paddingBlock: 10 }}
            >
                <Grid>
                    <div
                        className={cn("navigate-back")}
                        onClick={() => navigate(-1)}
                    >
                        <ArrowBackIosIcon />
                        <span>Đăng chuyến</span>
                    </div>
                </Grid>
                <Container maxWidth="md">
                 
                    <CreateRidePostForm
                        ridePost={ridePost}
                    />
                </Container>
            </Container>
        </>
    )
}