import { useLocation, useNavigate } from "react-router-dom";
import style from "./BookingDetail.module.css";
import classNames from "classnames/bind";
import RidePostItem from "../../component/RidePostItem";
import { useContext, useEffect, useState } from "react";
import { Button, CircularProgress, Grid, Typography } from "@mui/material";
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import Vehicle from "../../component/Vehicle";
import { routes } from "../../config/routes";
import ModalWarningDelete from "../../component/ModalWarningDelete";
import Map from "../../component/Map";
import SeatInput from "../../component/SeatInput";
import ChairAltIcon from '@mui/icons-material/ChairAlt';
import { createBooking, findBooking } from "../../services/bookingService";
import ReviewForm from "../../component/ReviewForm";
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { getReviews } from "../../services/reviewService";
import { AuthContext } from "../../context/AuthContext";
import ReviewsIcon from '@mui/icons-material/Reviews';
import RateReviewIcon from '@mui/icons-material/RateReview';
import ReviewItem from "../../component/ReviewItem";

const cn = classNames.bind(style);

export default function BookingDetail() {
    const location = useLocation();
    const id = location.pathname.substring(location.pathname.lastIndexOf("/") + 1)
    const [booking, setBooking] = useState()
    const navigate = useNavigate()
    const [showWarningCancel, setShowWarningCancel] = useState(false)
    const [ridePost, setRidePost] = useState()
    const [loading, setLoading] = useState(false);
    const [openFormReview, setOpenFormReview] = useState(false)
    const [showButtonReview, setShowButtonReview] = useState();
    const [reviews, setReviews] = useState([]);
    const { user } = useContext(AuthContext);
    const [update, setUpdate] = useState(new Date())
    //Receive bookings
    useEffect(() => {
        (async () => {
            try {
                setLoading(true)
                const data = await findBooking({
                    id: Number(id)
                });
                if (data.result?.data) {
                    setBooking(data.result?.data[0])
                    setRidePost(data.result?.data[0].ridePost)
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
            finally {
                setLoading(false);
            }
        })()
    }, [update])

    //Handling cancel a booking
    async function handleCancel() {
        try {
            setShowWarningCancel(false)
            setLoading(true)
            const data = await createBooking({
                bookingId: booking.id,
                status: "CANCEL"
            });
            if (data.code == 201) {
                navigate(routes.trip, { replace: true })
            }
        }
        catch (error) {
            console.error("Error deleting ride post:", error);
        }
        finally {
            setLoading(false);
        }
    }

    //Handling update booking status
    async function handleBookingTrip(status) {
        try {
            setLoading(true)
            const data = await createBooking({
                bookingId: booking.id,
                status: status
            });
            if (data.code == 201) {
                if (data.result.status == "COMPLETE") {
                    setUpdate(new Date())
                    setOpenFormReview(true)
                }
            }
        }
        catch (error) {
            console.error("Error creating booking:", error);
        }
        finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        (async () => {
            if (booking?.ridePost?.id) {
                try {
                    const data = await getReviews({
                        page: 1,
                        size: 1,
                        customerId: user.id,
                        ridePostId: ridePost.id
                    });
                    if (data.result?.data) {
                        if (data.result?.data.length == 0) {
                            setShowButtonReview(true)
                        }
                        else {
                            setShowButtonReview(false)
                            setReviews(data.result?.data)
                        }
                    }
                } catch (error) {
                    console.error("Error fetching ride posts:", error);
                }
            }
        })()
    }, [booking, update])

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
                                    savedRoute={ridePost?.routes}
                                />
                                <div className={cn("inner-content")}>
                                    {
                                        ridePost &&
                                        <RidePostItem
                                            ridePost={ridePost}
                                            isNavigate={true}
                                            booking={booking}
                                            onNavigate={() => {
                                                navigate(routes.bookingDetail.replace(":id", booking.id))
                                            }}
                                        />
                                    }
                                    {
                                        <Grid container size={6}>
                                            <Grid container size={12}>
                                                <ChairAltIcon />
                                                <Typography fontWeight={"bold"}>Số lượng đặt chỗ ngồi</Typography>
                                            </Grid>
                                            <Grid size={1}>
                                                <SeatInput
                                                    disable={true}
                                                    seat={booking?.seat}
                                                />
                                            </Grid>
                                        </Grid>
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
                                        <Vehicle
                                            vehicle={ridePost?.vehicle}
                                            isEdit={false}
                                        />
                                    </Grid>
                                    {
                                        booking.status == "COMPLETE" && (
                                            <Grid container alignItems={"center"} spacing={1} marginBottom={1}>
                                                <ReviewsIcon />
                                                <Typography fontWeight={"bold"} >Đánh giá</Typography>
                                            </Grid>
                                        )
                                    }
                                    {
                                        booking.status == "COMPLETE" && reviews.length === 0 && (
                                            <Grid className={cn("noti-empty")}>
                                                <RateReviewIcon className={cn("icon-noti")} />
                                                <Typography className={cn("content")}>Chưa có đánh giá</Typography>
                                            </Grid>
                                        )
                                    }
                                    < ReviewItem
                                        review={reviews[0]}
                                    />
                                    {booking && (
                                        <Grid container spacing={1} justifyContent="flex-end" className={cn("booking-actions")}>
                                            {booking.status === "WAIT" && (
                                                <Grid item xs={12} sm={6} md={2}>
                                                    <Button
                                                        variant="outlined"
                                                        color="error"
                                                        fullWidth
                                                        onClick={() => setShowWarningCancel(true)}
                                                        startIcon={<CancelIcon />}
                                                    >
                                                        Hủy
                                                    </Button>
                                                </Grid>
                                            )}
                                            {ridePost?.status === "COMPLETED" && booking.status === "CONFIRM" && (
                                                <Grid item xs={12} sm={6} md={4}>
                                                    <Button
                                                        variant="contained"
                                                        color="success"
                                                        fullWidth
                                                        onClick={() => handleBookingTrip("COMPLETE")}
                                                        startIcon={<CheckCircleIcon />}
                                                    >
                                                        Xác nhận hoàn thành chuyến đi
                                                    </Button>
                                                </Grid>
                                            )}
                                            {ridePost?.status === "COMPLETED" && booking.status === "COMPLETE" &&
                                                showButtonReview &&
                                                (
                                                    <Grid item xs={12} sm={6} md={4}>
                                                        <Button
                                                            variant="contained"
                                                            color="error"
                                                            fullWidth
                                                            onClick={() => setOpenFormReview(true)}
                                                        // startIcon={<CheckCircleIcon />}
                                                        >
                                                            Đánh giá
                                                        </Button>
                                                    </Grid>
                                                )}
                                        </Grid>
                                    )}

                                </div>
                                <ModalWarningDelete
                                    message={"Bạn có chắc chắn hủy ?"}
                                    onCLickAgree={handleCancel}
                                    setShow={setShowWarningCancel}
                                    show={showWarningCancel}
                                />

                                <ReviewForm
                                    open={openFormReview}
                                    setOpen={setOpenFormReview}
                                    ridePost={ridePost}
                                    booking={booking}
                                    setUpdate={setUpdate}
                                // onConfirm={}
                                />

                            </Grid>
                        }
                    </>
            }
        </>
    )
}