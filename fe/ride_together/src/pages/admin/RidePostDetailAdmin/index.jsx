import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { createRidePost, findRidePost } from "../../../services/ridePostService";
import RidePostItem from "../../../component/RidePostItem";
import BookingCustomer from "../../../component/BookingCustomer";
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import Vehicle from "../../../component/Vehicle";
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import ModalWarningDelete from "../../../component/ModalWarningDelete";
import { Box, Button, CircularProgress, Grid, Typography } from "@mui/material";
import style from "./RidePostDetail.module.css"
import classNames from "classnames/bind";
import ProfileTabReview from "../../../component/ProfileTabReview";
import ReviewsIcon from '@mui/icons-material/Reviews';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';

const cn = classNames.bind(style)

export default function RidePostDetailAdmin() {
    const location = useLocation();
    const navigate = useNavigate();
    const ridePostId = parseInt(location.pathname.split("/").pop());
    const [ridePost, setRidePost] = useState();
    const [isUpdate, setIsUpdate] = useState(false);
    const [showWaringDelete, setShowWarningDelete] = useState(false);
    const [loading, setLoading] = useState(false);

    //Handle find a user by id
    const handleFindUserById = async () => {
        if (ridePostId) {
            try {
                setLoading(true)
                const data = await findRidePost({
                    id: Number(ridePostId)
                });
                if (data.result?.data) {
                    setRidePost(data.result?.data[0])
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false)
            }

        }
    }

    useEffect(() => {
        handleFindUserById()
    }, [ridePostId, isUpdate]);

    //handle submit to create a ride post
    async function handleConfirmRidePost(status) {
        try {

            const data = await createRidePost({
                id: ridePostId,
                status: status
            });
            if (data.code == 201) {
                setIsUpdate(!isUpdate)
                setShowWarningDelete(false)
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
                                <Grid container justifyContent="space-between" alignItems="center" mb={2}>
                                    <Grid item sx={{ cursor: 'pointer' }} onClick={() => navigate(-1)}>
                                        <Box display="flex" alignItems="center">
                                            <ArrowBackIosIcon fontSize="small" />
                                            <Typography fontWeight="medium">QUAY LẠI</Typography>
                                        </Box>
                                    </Grid>
                                </Grid>
                                <div className={cn("inner-content")}>
                                    {
                                        ridePost && ridePost.status == "OPEN" && (
                                            <>
                                                <Grid size={12} marginBottom={1} container justifyContent={"end"}>
                                                    <Grid size={2}>
                                                        <Button variant="outlined" color="inherit" style={{ "width": "100%" }}
                                                            onClick={() => {
                                                                setShowWarningDelete(true)
                                                            }}

                                                        >Hủy</Button>
                                                    </Grid>
                                                </Grid>
                                            </>
                                        )
                                    }

                                    <RidePostItem
                                        ridePost={ridePost}
                                        isNavigate={false}
                                    />
                                    <BookingCustomer
                                        ridePost={ridePost}
                                    />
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
                                    <Grid container alignItems={"center"} spacing={1} marginBottom={1}>
                                        <ReviewsIcon />
                                        <Typography fontWeight={"bold"} >Đánh giá</Typography>
                                    </Grid>
                                    <ProfileTabReview
                                        userId={ridePost.user.id}
                                    />
                                </div>
                                <ModalWarningDelete
                                    onCLickAgree={() => handleConfirmRidePost("CANCELLED")}
                                    setShow={setShowWarningDelete}
                                    show={showWaringDelete}
                                    message={"Bạn có chắc muốn hủy chuyến đi này?"}
                                />
                            </Grid>
                        }
                    </>
            }
        </>
    )
}