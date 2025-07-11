import { useLocation, useNavigate } from "react-router-dom"
import CreateRideRequestForm from "../../component/CreateRideRequestForm";
import { Container } from "@mui/material";
import style from "./CreateRideRequest.module.css"
import classNames from "classnames/bind";
const cn = classNames.bind(style)

export default function CreateRideRequest() {
    const location = useLocation();
    var rideRequest = location.state?.rideRequest
    const navigate = useNavigate()
    return (
        <>
            <Container maxWidth="md">
                <CreateRideRequestForm
                    rideRequest={rideRequest}
                />
            </Container>

        </>
    )
}