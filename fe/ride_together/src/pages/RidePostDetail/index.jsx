import { useLocation, useNavigate } from "react-router-dom";
import style from "./RidePostDetail.module.css";
import classNames from "classnames/bind";
import RidePostItem from "../../component/RidePostItem";
import { useContext, useEffect, useState } from "react";
import { createRidePost, deleteRidePost, findRidePost } from "../../services/ridePostService";
import { Alert, Button, CircularProgress, Grid, Typography } from "@mui/material";
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import Vehicle from "../../component/Vehicle";
import EditIcon from '@mui/icons-material/Edit';
import { routes } from "../../config/routes";
import ModalWarningDelete from "../../component/ModalWarningDelete";
import Map from "../../component/Map";
import SeatInput from "../../component/SeatInput";
import ChairAltIcon from '@mui/icons-material/ChairAlt';
import { createBooking } from "../../services/bookingService";
import { AuthContext } from "../../context/AuthContext";
import BookingCustomer from "../../component/BookingCustomer";
const cn = classNames.bind(style);

export default function RidePostDetail() {
    const location = useLocation();
    const id = location.pathname.substring(location.pathname.lastIndexOf("/") + 1)
    const [isEdit, setIsEdit] = useState();
    const [ridePost, setRidePost] = useState()
    const navigate = useNavigate()
    const [showWarningDelete, setShowWarningDelete] = useState(false)
    const [errorDelete, setErrorDelete] = useState(false)
    const [seat, setSeat] = useState(1)
    const { user } = useContext(AuthContext);

    const [loading, setLoading] = useState(false);
    const [updateBooking, setUpdateBooking] = useState(false);
    const [updateRidePost, setUpdateRidePost] = useState(false);

    useEffect(
        () => {
            if (ridePost) {
                if (ridePost.user.id == user.id) {
                    setIsEdit(true)
                }
            }
        }, [ridePost]
    )

    //Get ride posts
    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const data = await findRidePost({
                    id: Number(id)
                });
                if (data.result?.data) {
                    setRidePost(data.result?.data[0])
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
            finally {
                setLoading(false);
            }
        })()
    }, [updateBooking, updateRidePost])

    //Handling delete a ride post
    async function handleDeleteRidePost() {
        try {
            setShowWarningDelete(false)
            setLoading(true)
            const data = await deleteRidePost({
                id: ridePost.id
            });
            if (data.code == 200) {
                navigate(-1)
            }
        }
        catch (error) {
            setErrorDelete(true)
            console.error("Error deleting ride post:", error);
        }
        finally {
            setLoading(false);
        }
    }

    //Handling create a booking 
    async function handleBookingTrip() {
        try {
            if (seat != "") {
                setLoading(true)
                const data = await createBooking({
                    memberId: user.id,
                    ridePostId: ridePost.id,
                    seat: seat
                });
                if (data.code == 201) {
                    navigate(routes.resultBooking.replace(":result", "success"), {
                        replace: true,
                        state: { ridePostId: ridePost.id }
                    }
                    )
                }
                else {
                    navigate(routes.resultBooking.replace(":result", "fail"), {
                        replace: true,
                        state: { ridePostId: ridePost.id }
                    }
                    )
                }
            }
        }
        catch (error) {
            navigate(routes.resultBooking.replace(":result", "fail"), { replace: true, state: { ridePostId: ridePost.id } })
            console.error("Error creating booking:", error);
        }
        finally {
            setLoading(false);
        }
    }



    //handle submit to create a ride post
    async function handleConfirmRidePost(status) {
        try {

            const data = await createRidePost({
                id: ridePost.id,
                status: status
            });
            if (data.code == 201) {
                setUpdateRidePost(!updateRidePost)
            }

        }
        catch (error) {
            console.error("Error fetching data:", error);
        }
    }
    return (
        <>
            {
                loading ? (
                    <Grid justifyContent={"center"} alignItems={"center"} >
                        <CircularProgress color="success" size="3rem" />
                    </Grid>
                ) :
                    <>
                        {
                            ridePost &&
                            <Grid padding={3}>
                                <Map
                                    start={ridePost?.startLocationCoordinates}
                                    end={ridePost?.endLocationCoordinates}
                                    savedRoute={ridePost.routes}
                                />
                                <div className={cn("inner-content")}>
                                    {
                                        isEdit && (
                                            <Grid container justifyContent={"end"} marginBottom={1} spacing={1}>
                                                {
                                                    errorDelete &&
                                                    <Alert severity="error">Chuyến đi đã được thực hiện</Alert>

                                                }
                                                {
                                                    ridePost && ridePost.status == "OPEN" && (
                                                        <Button
                                                            onClick={() => navigate(routes.createRidePost,
                                                                { state: { ridePost: ridePost } })}
                                                            variant="contained" color="success">
                                                            <EditIcon />
                                                            Chỉnh sửa
                                                        </Button>
                                                    )
                                                }
                                            </Grid>
                                        )
                                    }
                                    {
                                        ridePost &&
                                        <RidePostItem
                                            ridePost={ridePost}
                                            isNavigate={false}
                                        />
                                    }
                                    {
                                        !isEdit && (
                                            <Grid container size={6}>
                                                <Grid container size={12}>
                                                    <ChairAltIcon />
                                                    <Typography fontWeight={"bold"}>Số lượng đặt chỗ ngồi</Typography>
                                                </Grid>
                                                <Grid size={1}>
                                                    <SeatInput
                                                        seat={seat}
                                                        setSeat={setSeat}
                                                    />
                                                </Grid>
                                            </Grid>
                                        )
                                    }
                                    {
                                        isEdit &&
                                        <BookingCustomer
                                            setUpdateBooking={setUpdateBooking}
                                            updateBooking={updateBooking}
                                            ridePost={ridePost}
                                        />
                                    }
                                    <Grid size={12} marginBottom={1} marginTop={2}>
                                        <Grid container alignItems={"center"} spacing={1} marginBottom={1}>
                                            <ChatBubbleOutlineIcon />
                                            <Typography fontWeight={"bold"} >Ghi chú</Typography>
                                        </Grid>
                                        <div className={cn("note")}>
                                            <span>{ridePost?.note}</span>
                                        </div>
                                    </Grid>
                                    <Grid size={12} marginBottom={1} marginTop={2}>
                                        <Grid container alignItems={"center"} spacing={1} marginBottom={1}>
                                            <DirectionsCarIcon />
                                            <Typography fontWeight={"bold"}>Thông tin xe</Typography>
                                        </Grid>
                                        <Grid container size={12}
                                            className={cn("car-item")}
                                            paddingBlock={0.5}
                                            alignItems={"center"}
                                            justifyContent={"space-between"}
                                        >
                                            <Vehicle
                                                vehicle={ridePost?.vehicle}
                                                isEdit={false}
                                            />
                                        </Grid>
                                    </Grid>
                                    {
                                        isEdit && (
                                            <Grid size={12} container spacing={1} justifyContent={"end"}>
                                                {
                                                    ridePost && ridePost.status == "OPEN" && (
                                                        <>
                                                            <Grid size={2}>
                                                                <Button variant="outlined" color="inherit" style={{ "width": "100%" }}
                                                                    onClick={() => handleConfirmRidePost("CANCEL")}

                                                                >Hủy</Button>
                                                            </Grid>
                                                            <Grid size={2}>
                                                                <Button variant="contained" color="error"
                                                                    onClick={() => setShowWarningDelete(true)}
                                                                    style={{ "width": "100%" }}>Xóa</Button>
                                                            </Grid>
                                                            <Grid size={2}>
                                                                <Button variant="contained" color="success"
                                                                    onClick={() => handleConfirmRidePost("IN_PROGRESS")}
                                                                    style={{ "width": "100%" }}>Xác nhận</Button>
                                                            </Grid>
                                                        </>
                                                    )
                                                }
                                                {
                                                    ridePost && ridePost.status == "IN_PROGRESS" &&
                                                    <Grid size={2}>
                                                        <Button variant="contained" color="success" style={{ "width": "100%" }}
                                                            onClick={() => handleConfirmRidePost("COMPLETED")}

                                                        >Hoàn thành</Button>
                                                    </Grid>
                                                }
                                            </Grid>
                                        )

                                    }
                                    {
                                        ridePost?.status != "COMPLETED" && !isEdit &&
                                        new Date(ridePost?.departureDate) >= new Date() &&
                                        (
                                            <Grid size={12}>
                                                <Button variant="contained" color="primary" style={{ "width": "100%" }}
                                                    onClick={handleBookingTrip}>Đặt chuyến</Button>
                                            </Grid>
                                        )
                                    }
                                </div>
                                <ModalWarningDelete
                                    onCLickAgree={handleDeleteRidePost}
                                    setShow={setShowWarningDelete}
                                    show={showWarningDelete}
                                />
                            </Grid>
                        }
                    </>
            }
        </>
    )
}