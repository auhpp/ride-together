import { useLocation, useNavigate } from "react-router-dom";
import style from "./RideRequestDetail.module.css";
import classNames from "classnames/bind";
import { useContext, useEffect, useState } from "react";
import { Button, CircularProgress, Grid, Typography } from "@mui/material";
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ModalWarningDelete from "../../component/ModalWarningDelete";
import SeatInput from "../../component/SeatInput";
import ChairAltIcon from '@mui/icons-material/ChairAlt';
import { AuthContext } from "../../context/AuthContext";
import { createRideRequest, deleteRideRequest, getRideRequests } from "../../services/rideRequestService";
import RideRequestItem from "../../component/RideRequestItem";
import EditIcon from '@mui/icons-material/Edit';
import { routes } from "../../config/routes";

const cn = classNames.bind(style);

export default function RideRequestDetail() {
    const location = useLocation();
    const id = location.pathname.substring(location.pathname.lastIndexOf("/") + 1)
    const [isEdit, setIsEdit] = useState();
    const [rideRequest, setRideRequest] = useState()
    const navigate = useNavigate()
    const [showWarningDelete, setShowWarningDelete] = useState(false)
    const [errorDelete, setErrorDelete] = useState(false)
    const [seat, setSeat] = useState(1)
    const { user } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);
    const [updateRideRequest, setUpdateRideRequest] = useState(false);

    useEffect(
        () => {
            if (rideRequest) {
                if (rideRequest.user.id == user.id) {
                    setIsEdit(true)
                }
            }
        }, [rideRequest]
    )

    //Get ride requests
    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const data = await getRideRequests({
                    id: Number(id)
                });
                if (data.result?.data) {
                    setRideRequest(data.result?.data[0])
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
            finally {
                setLoading(false);
            }
        })()
    }, [updateRideRequest])

    //handle submit to update status of the ride request
    async function handleConfirmRideRequest(status) {
        try {
            const data = await createRideRequest({
                id: rideRequest.id,
                status: status
            });
            if (data.code == 201) {
                setUpdateRideRequest(!updateRideRequest)
            }
            setShowWarningDelete(false)
        }
        catch (error) {
            console.error("Error fetching data:", error);
        }
    }
    const handleDeleteRideRequest = async () => {
        const data = await deleteRideRequest({ id: rideRequest.id })
        if (data.code == 200) {
            navigate(-1)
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

                                <div className={cn("inner-content")}>
                                    {
                                        isEdit && (
                                            <Grid container justifyContent={"end"} marginBottom={1} spacing={1}>

                                                {
                                                    rideRequest && rideRequest.status == "WAIT" && (
                                                        <Button
                                                            onClick={() => navigate(routes.createRideRequest,
                                                                { state: { rideRequest: rideRequest } })}
                                                            variant="contained" color="success">
                                                            <EditIcon />
                                                            Chỉnh sửa
                                                        </Button>
                                                    )
                                                }
                                            </Grid>
                                        )
                                    }
                                    <RideRequestItem
                                        rideRequest={rideRequest}
                                        isNavigate={false}
                                    />

                                    <Grid container size={6}>
                                        <Grid container size={12}>
                                            <ChairAltIcon />
                                            <Typography fontWeight={"bold"}>Ghế</Typography>
                                        </Grid>
                                        <Grid size={1}>
                                            <SeatInput
                                                seat={seat}
                                                disable={true}
                                            />
                                        </Grid>
                                    </Grid>
                                    <Grid size={12} marginBottom={1} marginTop={2}>
                                        <Grid container alignItems={"center"} spacing={1} marginBottom={1}>
                                            <ChatBubbleOutlineIcon />
                                            <Typography fontWeight={"bold"} >Ghi chú</Typography>
                                        </Grid>
                                        <div className={cn("note")}>
                                            <span>{rideRequest?.note}</span>
                                        </div>
                                    </Grid>
                                    {
                                        isEdit && (
                                            <Grid size={12} container spacing={1} justifyContent={"end"}>
                                                {
                                                    rideRequest && rideRequest.status == "WAIT" && (
                                                        <>
                                                            <Grid size={2}>
                                                                <Button variant="outlined" color="inherit" style={{ "width": "100%" }}
                                                                    onClick={() => setShowWarningDelete(true)}

                                                                >Hủy</Button>
                                                            </Grid>
                                                            <Grid size={2}>
                                                                <Button variant="contained" color="success"
                                                                    onClick={() => handleConfirmRideRequest("FOUND")}
                                                                    style={{ "width": "100%" }}>Đã tìm thấy tài xế</Button>
                                                            </Grid>
                                                        </>
                                                    )
                                                }
                                                {
                                                    rideRequest && rideRequest.status == "CANCEL" && (
                                                        <>
                                                            <Grid size={2}>
                                                                <Button variant="contained"
                                                                    color="error" style={{ "width": "100%" }}
                                                                    onClick={() => handleDeleteRideRequest()}

                                                                >Xóa</Button>
                                                            </Grid>
                                                        </>
                                                    )
                                                }
                                            </Grid>
                                        )
                                    }

                                </div>
                                <ModalWarningDelete
                                    onCLickAgree={() => handleConfirmRideRequest("CANCEL")}
                                    setShow={setShowWarningDelete}
                                    show={showWarningDelete}
                                    message={"Bạn có chắc chắn muốn hủy?"}
                                />
                            </Grid>
                        }
                    </>
            }
        </>
    )
}