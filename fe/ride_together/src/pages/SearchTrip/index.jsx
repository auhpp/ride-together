import { Button, Fab, Grid, Pagination, Typography } from "@mui/material";
import LocationInput from "../../component/LocationInput";
import style from "./SearchTrip.module.css";
import classNames from "classnames/bind";
import SeatInput from "../../component/SeatInput";
import DateInput from "../../component/DateInput";
import { useEffect, useState } from "react";
import { findRidePost } from "../../services/ridePostService";
import RidePostItem from "../../component/RidePostItem";
import SearchOffIcon from '@mui/icons-material/SearchOff';
import dayjs from "dayjs";
import { useLocation, useNavigate } from "react-router-dom";
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import { routes } from "../../config/routes";
const cn = classNames.bind(style);

export default function SearchTrip() {
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const [startLocation, setStartLocation] = useState({
        name: searchParams.get('startName') ?? "",
        longitude: searchParams.get('startLon') ?? "",
        latitude: searchParams.get('startLat') ?? ""
    });
    const [endLocation, setEndLocation] = useState({
        name: searchParams.get('endName') ?? "",
        longitude: searchParams.get('endLon') ?? "",
        latitude: searchParams.get('endLat') ?? ""
    });
    const [departureDate, setDepartureDate] = useState(searchParams.get('departureDate') ??
        dayjs(new Date()).format('YYYY-MM-DD'))
    const [seat, setSeat] = useState(searchParams.get('seat') ?? 1)
    var [ridePosts, setRidePosts] = useState([]);
    var [totalPageRidePost, setTotalPageRidePost] = useState(1);
    var [currentPageRidePost, setCurrentPageRidePost] = useState(1);
    var [pageSizeRidePost, setPageSizeRidePost] = useState(10);
    const [showSearchMore, setShowSearchMore] = useState(false)

    const navigate = useNavigate()

    useEffect(
        () => {
            navigate(
                `?${new URLSearchParams({
                    startName: startLocation.name,
                    startLon: startLocation.longitude,
                    startLat: startLocation.latitude,
                    endName: endLocation.name,
                    endLon: endLocation.longitude,
                    endLat: endLocation.latitude,
                    seat: seat,
                    departureDate: departureDate
                })}`
            )
        }, [startLocation, endLocation, departureDate, seat]
    )

    useEffect(
        () => {
            handleSubmit()
        }, []
    )

    //handle submit to search ride post
    async function handleSubmit() {
        try {
            var valid = true;
            if (startLocation == "" || endLocation == "" || departureDate == "" ||
                seat == "" || startLocation.longitude == "" || startLocation.latitude == "" ||
                endLocation.latitude == "" || endLocation.longitude == ""
            ) {
                valid = false;
            }
            if (valid) {
                console.log(valid)
                const data = await findRidePost({
                    departureDate: departureDate,
                    endLocationLatitude: endLocation.latitude,
                    endLocationLongitude: endLocation.longitude,
                    startLocationLatitude: startLocation.latitude,
                    startLocationLongitude: startLocation.longitude,
                    seat: seat,
                });
                if (data.code == 200) {
                    setShowSearchMore(true)
                    setRidePosts(data.result.data)
                }
            }
        }
        catch (error) {
            console.error("Error fetching data:", error);
        }
    }
    //Pagination
    const handleChangePagination = (e, p) => {
        setCurrentPageRidePost(p);
    }

    const handleNavigateToCreateRideRequest = () => {
        var rideRequest = {
            startLocation: startLocation,
            endLocation: endLocation,
            seat: seat,
            departureDate: departureDate
        }
        navigate(routes.createRideRequest, { state: { rideRequest: rideRequest } })
    }
    return (
        <>
            <Grid container
                padding={3}
                justifyContent={"center"} className={cn("inner-wrap")}>
                <Grid size={12} textAlign="center" marginBottom={2}>
                    <Typography variant="h5" fontWeight="bold" display="flex" alignItems="center" justifyContent="center" gap={1}>
                        <TravelExploreIcon color="primary" />
                        Tìm chuyến đi
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                        Nhập điểm đón, điểm đến và ngày khởi hành để tìm chuyến phù hợp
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
                        <Grid container marginBottom={1} size={12}>
                            <Grid size={6}>
                                <DateInput
                                    label={"Ngày khởi hành"}
                                    date={departureDate}
                                    setDate={setDepartureDate}

                                />
                            </Grid>
                            <Grid size={6}>
                                <SeatInput
                                    seat={seat}
                                    setSeat={setSeat}
                                />
                            </Grid>
                        </Grid>

                        <Grid size={12}>
                            <Button style={{ "width": "100%" }}
                                onClick={handleSubmit}
                                variant="contained" color="primary">Tìm chuyến</Button>
                        </Grid>
                    </Grid>
                </Grid>
                <Grid container marginTop={4} size={12}>

                    {
                        ridePosts.map(
                            it => (
                                <Grid size={12}>
                                    {
                                        it &&
                                        <RidePostItem
                                            ridePost={it}
                                            isNavigate={true}
                                        />
                                    }
                                </Grid>
                            )
                        )
                    }
                    {
                        ridePosts.length == 0 && (
                            <Grid size={12} textAlign={"center"}
                                justifyContent={"center"} marginTop={14}>
                                <Typography className={cn("notifi-not-found")}>
                                    <SearchOffIcon />
                                    <span>
                                        Không tìm thấy kết quả
                                    </span>
                                </Typography>
                            </Grid>
                        )
                    }
                    {
                        showSearchMore && (
                            <Grid container justifyContent={"end"} >
                                <Fab
                                    onClick={handleNavigateToCreateRideRequest}
                                    title="Tìm chuyến"
                                    color="primary"
                                    aria-label="add"
                                    className={cn("fab")}
                                >
                                    <TravelExploreIcon />
                                </Fab>
                            </Grid>
                        )
                    }
                    {
                        ridePosts.length != 0 &&
                        <Grid size={12}>
                            <Pagination
                                count={totalPageRidePost}
                                size="large"
                                page={currentPageRidePost}
                                shape="rounded"
                                color="primary"
                                onChange={handleChangePagination}
                                className={cn("pagination")}
                            />
                        </Grid>
                    }
                </Grid>
            </Grid>
        </>
    )
}