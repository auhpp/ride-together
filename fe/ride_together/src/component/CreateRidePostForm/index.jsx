import { Button, FormControl, FormHelperText, FormLabel, Grid, Input, InputAdornment, InputLabel, Pagination, Radio, TextField } from "@mui/material";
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


const cn = classNames.bind(style);
export default function CreateRidePostForm({
    ridePost
}) {
    const [startLocation, setStartLocation] = useState({ name: ridePost?.startLocation ?? "" });
    const [endLocation, setEndLocation] = useState({ name: ridePost?.endLocation ?? "" });
    const [departureDate, setDepartureDate] = useState(ridePost?.departureDate ?? dayjs(new Date()).format('YYYY-MM-DD'))
    const [departureTime, setDepartureTime] = useState(ridePost?.departureTime ?? "")
    const [seat, setSeat] = useState(ridePost?.seat ?? 1)
    const [price, setPrice] = useState(ridePost?.pricePerKm ?? "")
    const [priceError, setPriceError] = useState("")
    const [note, setNote] = useState(ridePost?.note ?? "")
    const [vehicle, setVehicle] = useState(ridePost?.vehicle ?? "")
    var [vehicles, setVehicles] = useState([]);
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
                departureTime == "" || seat == "" || price == "" || vehicle == ""
            ) {
                valid = false;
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
                    pricePerKm: price,
                    seat: seat,
                    vehicleId: vehicle.id
                });
                if (data.code == 201) {
                    navigate(routes.driver, { replace: true })
                }
            }
        }
        catch (error) {
            console.error("Error fetching data:", error);
        }
    }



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
                        <TimeInput
                            label={"Thời gian khởi hành"}
                            time={departureTime}
                            setTime={setDepartureTime}
                        />
                    </Grid>
                    <Grid container marginBottom={1} spacing={4}>
                        <Grid size={6}>
                            <SeatInput
                                seat={seat}
                                setSeat={setSeat}
                            />
                        </Grid>
                        <Grid size={6}>
                            <FormControl fullWidth sx={{ m: 1 }} variant="standard">
                                <InputLabel
                                    error={priceError != ""}
                                    htmlFor="standard-adornment-amount">Giá</InputLabel>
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
                        </Grid>
                    </Grid>
                    <Grid size={12} marginBottom={1}>
                        <Grid container alignItems={"center"} spacing={1}>
                            <FormLabel style={{ paddingLeft: "10px" }}>Chọn xe</FormLabel>
                            <AddCircleOutlineIcon
                                titleAccess="Thêm xe"
                                onClick={() => setVehicleOpen(true)}
                                style={{ "cursor": "pointer" }} />

                        </Grid>
                        <div className={cn("vehicle")}>

                            {
                                vehicles.map(
                                    (it, index) => (
                                        <Grid container className="vehicle-item">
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
                                        </Grid>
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