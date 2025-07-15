import { Button, FormControl, FormControlLabel, FormHelperText, FormLabel, Grid, Input, InputAdornment, InputLabel, Pagination, Radio, RadioGroup, TextField } from "@mui/material";
import style from "./CreateRidePostForm.module.css";
import classNames from "classnames/bind";
import LocationInput from "../LocationInput";
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import DateInput from "../DateInput";
import SeatInput from "../SeatInput";
import TimeInput from "../TimeInput";
import PaymentsIcon from '@mui/icons-material/Payments';
import { useEffect, useState } from "react";
import { getVehicles } from "../../services/vehicleService";
import Vehicle from "../Vehicle";
import { createRidePost } from "../../services/ridePostService";
import { useNavigate } from "react-router-dom";
import { routes } from "../../config/routes";
import dayjs from "dayjs";
import VehicleForm from "../VehicleForm";
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import Map from "../Map";


const cn = classNames.bind(style);
export default function CreateRidePostForm({
    ridePost
}) {
    const priceTypeOption = [
        {
            name: "Giá trên Kilomet",
            code: "PER_KILOMETER"
        },
        {
            name: "Thỏa thuận",
            code: "NEGOTIATED"
        },
        {
            name: "Giá cả chuyến đi",
            code: "FIXED_TRIP"
        },
    ]
    const [startLocation, setStartLocation] = useState({ name: ridePost?.startLocation ?? "" });
    const [endLocation, setEndLocation] = useState({ name: ridePost?.endLocation ?? "" });
    const [departureDate, setDepartureDate] = useState(ridePost?.departureDate ?? dayjs(new Date()).format('YYYY-MM-DD'))
    const [departureTime, setDepartureTime] = useState(ridePost?.departureTime ?? "")
    const [seat, setSeat] = useState(ridePost?.seat ?? 1)
    const [price, setPrice] = useState(ridePost?.price ?? "")
    const [priceError, setPriceError] = useState("")
    const [note, setNote] = useState(ridePost?.note ?? "")
    const [vehicle, setVehicle] = useState(ridePost?.vehicle ?? "")
    const [priceType, setPriceType] = useState(ridePost?.priceType ? { code: ridePost.priceType } : priceTypeOption[0])
    var [vehicles, setVehicles] = useState([]);
    const [routeRidePosts, setRouteRidePosts] = useState([]);
    var [totalPage, setTotalPage] = useState(1);
    var [currentPage, setCurrentPage] = useState(1);
    var [pageSize, setPageSize] = useState(10);
    const navigate = useNavigate()
    const [vehicleOpen, setVehicleOpen] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    //Get vehicles
    useEffect(() => {
        (async () => {
            try {
                const data = await getVehicles({
                    page: currentPage, size: pageSize
                });
                console.log("data ", data)
                if (data.result?.data) {
                    setVehicle(vehicle ?? data.result?.data[0])
                    setVehicles(data.result?.data)
                    setTotalPage(data.result.totalPage)
                    setCurrentPage(data.result.currentPage)
                    setPageSize(data.result.pageSize)
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        })()
    }, [currentPage, isUpdate])

    //Pagination
    const handleChangePagination = (e, p) => {
        setCurrentPage(p);
    }
    //handle submit to create a ride post
    async function handleSubmit() {
        try {
            var valid = true;
            if (startLocation == "" || endLocation == "" || departureDate == "" ||
                departureTime == "" || seat == "" || priceType == "" || vehicle == ""
            ) {
                valid = false;
            }
            if (priceType.code !== "NEGOTIATED") {
                if (price == "") valid = false;
            }
            if (valid) {
                console.log(valid)
                const data = await createRidePost({
                    id: ridePost?.id ? ridePost.id : "",
                    departureDate: departureDate, departureTime: departureTime,
                    endLocation: endLocation.name,
                    startLocation: startLocation.name,
                    endLocationLatitude: endLocation.latitude,
                    endLocationLongitude: endLocation.longitude,
                    startLocationLatitude: startLocation.latitude,
                    startLocationLongitude: startLocation.longitude,
                    note: note,
                    price: priceType.code == "NEGOTIATED" ? "" : price,
                    priceType: priceType.code,
                    seat: seat,
                    vehicleId: vehicle.id,
                    routes: routeRidePosts
                });
                if (data.code == 201) {
                    if (ridePost) {
                        navigate(routes.ridePostDetail.replace(":id", ridePost.id), { replace: true })
                    }
                    else {
                        navigate(routes.profile.replace(":id", data.result.user.id), { replace: true })
                    }
                }
            }
        }
        catch (error) {
            console.error("Error fetching data:", error);
        }
    }

    //Get tomtom route
    const fetchTomTomRoutes = async () => {
        if (!startLocation.latitude || !startLocation.longitude || !endLocation.latitude
            || !endLocation.longitude
        ) return;
        const url =
            `https://api.tomtom.com/routing/1/calculateRoute/${startLocation.latitude},${startLocation.longitude}:${endLocation.latitude},${endLocation.longitude}/json?key=${process.env.REACT_APP_TOM_TOM_KEY}`;

        try {
            const res = await fetch(url);
            const data = await res.json();

            const routesCoords = data.routes[0].legs[0].points

            console.log("route ", routesCoords)

            setRouteRidePosts(routesCoords);
        } catch (err) {
            console.error("Failed to fetch TomTom routes", err);
        }
    }

    //Handle change route
    const handleChangeRoute = (index, summary, coordinates) => {
        var routes = coordinates.map(
            it => ({
                latitude: it[0],
                longitude: it[1]
            })
        );
        setRouteRidePosts(routes)
    }

    useEffect(
        () => {
            fetchTomTomRoutes()
        }, [startLocation, endLocation]
    )
    return (
        <>
            {
                ridePost &&
                <Map
                    start={ridePost.startLocationCoordinates}
                    end={ridePost.endLocationCoordinates}
                    onRouteChange={handleChangeRoute}
                />
            }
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
                        <TimeInput
                            label={"Thời gian khởi hành"}
                            time={departureTime}
                            setTime={setDepartureTime}
                        />
                        <Grid size={4}>
                            <SeatInput
                                seat={seat}
                                setSeat={setSeat}
                            />
                        </Grid>
                    </Grid>
                    <div>
                        <InputLabel
                            style={{ "textAlign": "start" }}
                            error={priceError != ""}
                            htmlFor="standard-adornment-amount">Giá</InputLabel>
                        <Grid container alignItems={"center"} marginBottom={1}>
                            <Grid>
                                <RadioGroup
                                    aria-labelledby="demo-radio-buttons-group-label"
                                    defaultValue={priceTypeOption[0].code}
                                    name="radio-buttons-group"
                                    row
                                >
                                    {
                                        priceTypeOption.map(
                                            it => (
                                                <FormControlLabel
                                                    onClick={() => setPriceType(it)}
                                                    value={it.code} control={<Radio />} label={it.name} />
                                            )
                                        )
                                    }
                                </RadioGroup>
                            </Grid>
                            <Grid >
                                {
                                    priceType.code == "PER_KILOMETER" &&
                                    <FormControl fullWidth variant="standard">

                                        <Input
                                            value={price}
                                            onChange={(e) => {
                                                setPrice(e.target.value)
                                                if (!e.target.value) {
                                                    setPriceError("Nhập giá")
                                                }
                                                else {
                                                    setPriceError("")
                                                }
                                            }}
                                            id="standard-adornment-amount"
                                            startAdornment={<InputAdornment position="start">
                                                <PaymentsIcon />
                                            </InputAdornment>}
                                            endAdornment={<InputAdornment position="start">đồng / Km</InputAdornment>}
                                            error={priceError != ""}
                                        />
                                        {priceError && (
                                            <FormHelperText style={{ "color": "#d32f2f" }}>{priceError}</FormHelperText>
                                        )}
                                    </FormControl>
                                }
                                {
                                    priceType.code == "FIXED_TRIP" &&
                                    <FormControl fullWidth variant="standard">

                                        <Input
                                            value={price}
                                            onChange={(e) => {
                                                setPrice(e.target.value)
                                                if (!e.target.value) {
                                                    setPriceError("Nhập giá")
                                                }
                                                else {
                                                    setPriceError("")
                                                }
                                            }}
                                            id="standard-adornment-amount"
                                            startAdornment={<InputAdornment position="start">
                                                <PaymentsIcon />
                                            </InputAdornment>}
                                            endAdornment={<InputAdornment position="start">đồng</InputAdornment>}
                                            error={priceError != ""}
                                        />
                                        {priceError && (
                                            <FormHelperText style={{ "color": "#d32f2f" }}>{priceError}</FormHelperText>
                                        )}
                                    </FormControl>
                                }
                            </Grid>
                        </Grid>
                    </div>
                    <Grid size={12} marginBottom={1}>
                        <Grid container alignItems={"center"} spacing={1} marginBottom={1}>
                            <FormLabel style={{ paddingLeft: "0" }}>Chọn xe</FormLabel>
                            <AddCircleOutlineIcon
                                titleAccess="Thêm xe"
                                onClick={() => setVehicleOpen(true)}
                                style={{ "cursor": "pointer" }} />

                        </Grid>
                        <div className={cn("vehicle")}>

                            {
                                vehicles.map(
                                    (it, index) => (
                                        <>
                                            <div className={cn("vehicle-item")}>
                                                <Radio
                                                    checked={vehicle?.id == it.id}
                                                    onChange={(e) => {
                                                        setVehicle(it)
                                                    }}
                                                />
                                                <Vehicle
                                                    isEdit={false}
                                                    vehicle={it}
                                                />
                                            </div>
                                        </>
                                    )
                                )
                            }
                            {/* <!-- pagination --> */}
                            {
                                vehicles.length != 0 &&
                                <Pagination
                                    count={totalPage}
                                    size="small"
                                    page={currentPage}
                                    shape="rounded"
                                    color="primary"
                                    style={{ marginBottom: "4px" }}
                                    onChange={handleChangePagination}
                                    className={cn("pagination")}
                                />
                            }
                        </div>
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
                                ridePost?.id ? "Cập nhật" : "Đăng chuyến"
                            }</Button>
                    </Grid>
                </Grid>
            </div>
            <VehicleForm
                isUpdate={isUpdate}
                setIsUpdate={setIsUpdate}
                open={vehicleOpen}
                setOpen={setVehicleOpen}
            />
        </>
    )
}