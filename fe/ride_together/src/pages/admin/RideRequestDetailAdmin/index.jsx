import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ModalWarningDelete from "../../../component/ModalWarningDelete";
import { Box, Button, CircularProgress, Grid, Typography } from "@mui/material";
import style from "./RideRequestDetailAdmin.module.css"
import classNames from "classnames/bind";
import { createRideRequest, getRideRequests } from "../../../services/rideRequestService";
import RideRequestItem from "../../../component/RideRequestItem";
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';

const cn = classNames.bind(style)

export default function RideRequestDetailAdmin() {
    const location = useLocation();
    const navigate = useNavigate();
    const rideRequestId = parseInt(location.pathname.split("/").pop());
    const [rideRequest, setRideRequest] = useState();
    const [isUpdate, setIsUpdate] = useState(false);
    const [showWaringDelete, setShowWarningDelete] = useState(false);
    const [loading, setLoading] = useState(false);

    //Handle find a ride request by id
    const handleFindRdideRequestById = async () => {
        if (rideRequestId) {
            try {
                setLoading(true)
                const data = await getRideRequests({
                    id: Number(rideRequestId)
                });
                if (data.result?.data) {
                    setRideRequest(data.result?.data[0])
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false)
            }

        }
    }

    useEffect(() => {
        handleFindRdideRequestById()
    }, [rideRequestId, isUpdate]);

    //handle submit to update status of the ride request
    async function handleConfirmRideRequest(status) {
        try {

            const data = await createRideRequest({
                id: rideRequest.id,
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
                            rideRequest &&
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
                                        rideRequest && rideRequest.status == "WAIT" && (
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

                                    <RideRequestItem
                                        rideRequest={rideRequest}
                                        isNavigate={false}
                                    />
                                    <Grid size={12} marginBottom={1} marginTop={2}>
                                        <Grid container alignItems={"center"} spacing={1} marginBottom={1}>
                                            <ChatBubbleOutlineIcon />
                                            <Typography fontWeight={"bold"} >Ghi chú</Typography>
                                        </Grid>
                                        <div className={cn("note")}>
                                            <span>{rideRequest?.note}</span>
                                        </div>
                                    </Grid>
                                </div>
                                <ModalWarningDelete
                                    onCLickAgree={() => handleConfirmRideRequest("CANCEL")}
                                    setShow={setShowWarningDelete}
                                    show={showWaringDelete}
                                    message={"Bạn có chắc muốn hủy?"}
                                />
                            </Grid>
                        }
                    </>
            }
        </>
    )
}