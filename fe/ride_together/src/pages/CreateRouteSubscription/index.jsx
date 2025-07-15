import { Button, Grid, Typography } from "@mui/material";
import LocationInput from "../../component/LocationInput";
import style from "./RouteSubscription.module.css";
import classNames from "classnames/bind";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import MinorCrashIcon from '@mui/icons-material/MinorCrash';
import { createRouteSubscription } from "../../services/routeSubscriptionService";
import { routes } from "../../config/routes";

const cn = classNames.bind(style);

export default function CreateRouteSubscription() {
    const location = useLocation();
    const routeSubscription = location.state?.routeSubscription;
    const navigate = useNavigate();
    const [startLocation, setStartLocation] = useState({
        name: routeSubscription?.startLocation ?? "",
        longitude: routeSubscription?.startLocationCoordinates.longitude ?? "",
        latitude: routeSubscription?.startLocationCoordinates.latitude ?? ""
    });
    const [endLocation, setEndLocation] = useState({
        name: routeSubscription?.endLocation ?? "",
        longitude: routeSubscription?.endLocationCoordinates.longitude ?? "",
        latitude: routeSubscription?.endLocationCoordinates.latitude ?? ""
    });

    //Handle create route subscription
    const handleSubmit = async () => {
        if (startLocation.name != "" || endLocation.name != "") {
            const data = await createRouteSubscription({
                id: routeSubscription?.id,
                endLocation: endLocation.name,
                endLocationLatitude: endLocation.latitude,
                endLocationLongitude: endLocation.longitude,
                startLocation: startLocation.name,
                startLocationLatitude: startLocation.latitude,
                startLocationLongitude: startLocation.longitude
            })
            if (data.code == 201) {
                navigate(routes.profile.replace(":id", data.result.user.id))
            }
        }
    }


    return (
        <>
            <Grid container
                padding={3}
                justifyContent={"center"} className={cn("inner-wrap")}>
                <Grid size={12} textAlign="center" marginBottom={2}>
                    <Typography variant="h5" fontWeight="bold" display="flex" alignItems="center" justifyContent="center" gap={1}>
                        <MinorCrashIcon color="primary" />
                        Đăng ký tuyến
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                        Đăng ký để chúng tôi gửi thông báo cho bạn ngay khi có khách có nhu cầu phù hợp với tuyến của bạn
                    </Typography>
                </Grid>

                <Grid className={cn("inner-content")}>
                    <Grid container maxWidth={"sm"}>
                        <Grid size={12} marginBottom={1}>
                            <LocationInput
                                label={"Điểm đón"}
                                location={startLocation}
                                setLocation={setStartLocation}
                            />
                        </Grid>
                        <Grid size={12} marginBottom={1}>
                            <LocationInput
                                location={endLocation}
                                setLocation={setEndLocation}
                                label={"Điểm đến"}
                            />
                        </Grid>


                        <Grid size={12}>
                            <Button style={{ "width": "100%" }}
                                onClick={handleSubmit}
                                variant="contained" color="primary">{
                                    routeSubscription?.id ? "Cập nhật tuyến" :
                                        "Đăng ký tuyến"
                                }</Button>
                        </Grid>
                    </Grid>
                </Grid>
            </Grid>
        </>
    )
}