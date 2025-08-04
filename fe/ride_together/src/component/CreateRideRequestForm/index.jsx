import {
    Button, FormLabel,
    Grid, TextField
} from "@mui/material";
import style from "./CreateRideRequestForm.module.css";
import classNames from "classnames/bind";
import LocationInput from "../LocationInput";
import DateInput from "../DateInput";
import SeatInput from "../SeatInput";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { routes } from "../../config/routes";
import { createRideRequest } from "../../services/rideRequestService";
import { AuthContext } from "../../context/AuthContext";
import ContactInfoForm from "../ContactInfoForm";
import dayjs from "dayjs";

const cn = classNames.bind(style);
export default function CreateRideRequestForm({
    rideRequest
}) {
    const [seat, setSeat] = useState(rideRequest?.seat ?? "")
    const [note, setNote] = useState(rideRequest?.note ?? "")
    const navigate = useNavigate()
    const [open, setOPen] = useState(false)
    const { user } = useContext(AuthContext);
    const [newUser, setUser] = useState()
    // const [isUpdate, setIsUpdate] = useState(false);
    const [routeRideRequest, setRouteRideRequest] = useState([]);
    const [startLocation, setStartLocation] = useState(rideRequest.startLocation);
    const [endLocation, setEndLocation] = useState(rideRequest.endLocation);
    const [departureDate, setDepartureDate] = useState(rideRequest.departureDate ?? dayjs(new Date()).format('YYYY-MM-DD'))
    useEffect(
        () => {
            if (user)
                setUser({ phoneNumber: user.phoneNumber })
        }, [user]
    )

    //handle submit to create a ride request
    async function handleSubmit() {
        try {
            var valid = true;
            if (rideRequest.startLocation == "" || rideRequest.endLocation == "" || rideRequest.departureDate == "" ||
                rideRequest.seat == ""
            ) {
                valid = false;
            }
            if (newUser.phoneNumber == null || newUser.phoneNumber == "") {
                valid = false;
                setOPen(true)
            }
            if (valid) {
                console.log(valid)
                const data = await createRideRequest({
                    id: rideRequest?.id ? rideRequest.id : "",
                    departureDate: departureDate,
                    endLocation: endLocation.name,
                    startLocation: startLocation.name,
                    endLocationLatitude: endLocation.latitude,
                    endLocationLongitude: endLocation.longitude,
                    startLocationLatitude: startLocation.latitude,
                    startLocationLongitude: startLocation.longitude,
                    note: note,
                    seat: seat,
                    routes: routeRideRequest
                });
                if (data.code == 201) {
                    if (rideRequest.id) {
                        navigate(routes.rideRequestDetail.replace(":id", rideRequest.id))
                    }
                    else
                        navigate(routes.rideRequestList, { replace: true })
                }
            }
        }
        catch (error) {
            console.error("Error fetching data:", error);
        }
    }

    //Get routes
    const fetchTomTomRoutes = async () => {
        if (!rideRequest.startLocation.latitude || !rideRequest.startLocation.longitude || !rideRequest.endLocation.latitude
            || !rideRequest.endLocation.longitude
        ) return;
        const url =
            `https://api.tomtom.com/routing/1/calculateRoute/${rideRequest.startLocation.latitude},${rideRequest.startLocation.longitude}:${rideRequest.endLocation.latitude},${rideRequest.endLocation.longitude}/json?key=${process.env.REACT_APP_TOM_TOM_KEY}`;

        try {
            const res = await fetch(url);
            const data = await res.json();

            const routesCoords = data.routes[0].legs[0].points

            console.log("route ", routesCoords)

            setRouteRideRequest(routesCoords);
        } catch (err) {
            console.error("Failed to fetch TomTom routes", err);
        }
    }

    useEffect(
        () => {
            fetchTomTomRoutes()
        }, [rideRequest.startLocation, rideRequest.endLocation]
    )

    return (
        <>
            <div className={cn("inner-content")}>
                <Grid container>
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
                    <Grid container marginBottom={1} size={12} spacing={1}>
                        <DateInput
                            label={"Ngày khởi hành"}
                            date={departureDate}
                            setDate={setDepartureDate}
                        />
                        <Grid size={4}>
                            <SeatInput
                                seat={seat}
                                setSeat={setSeat}
                            />
                        </Grid>
                    </Grid>
                    <Grid size={12} marginBottom={1}>
                        <FormLabel style={{ paddingLeft: "10px" }}>Ghi chú</FormLabel>
                        <TextField
                            id="outlined-multiline-static"
                            placeholder="Ghi chú"
                            defaultValue={note}
                            multiline
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            style={{ "width": "100%" }}
                            rows={4}
                        />
                    </Grid>
                    <Grid size={12}>
                        <Button style={{ "width": "100%" }}
                            onClick={handleSubmit}
                            variant="contained" color="primary">{
                                rideRequest?.id ? "Cập nhật" : "Đăng"
                            }</Button>
                    </Grid>
                </Grid>
            </div>
            <ContactInfoForm
                open={open}
                setOpen={setOPen}
                setUser={setUser}
            />
        </>
    )
}