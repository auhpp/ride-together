import { useLocation, useNavigate } from "react-router-dom";
import style from "./RidePostDetail.module.css";
import classNames from "classnames/bind";
import RidePostItem from "../../component/RidePostItem";
import { useEffect, useState } from "react";
import { deleteRidePost, findRidePost } from "../../services/ridePostService";
import { Alert, Button, Grid, TextField, Typography } from "@mui/material";
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import Vehicle from "../../component/Vehicle";
import EditIcon from '@mui/icons-material/Edit';
import { routes } from "../../config/routes";
import ModalWarningDelete from "../../component/ModalWarningDelete";
import Map from "../../component/Map";
const cn = classNames.bind(style);

export default function RidePostDetail() {
    const location = useLocation();
    const id = location.pathname.substring(location.pathname.lastIndexOf("/") + 1)
    const isEdit = location.state?.isEdit;
    const [ridePost, setRidePost] = useState()
    const navigate = useNavigate()
    const [showWarningDelete, setShowWarningDelete] = useState(false)
    const [errorDelete, setErrorDelete] = useState(false)

    //Get ride posts
    useEffect(() => {
        (async () => {
            try {
                const data = await findRidePost({
                    id: Number(id)
                });
                if (data.result?.data) {
                    setRidePost(data.result?.data[0])
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        })()
    }, [])

    async function handleDeleteRidePost() {
        try {
            setShowWarningDelete(false)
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
    }


    return (
        <>
            <Map
                start={ridePost?.startLocationCoordinates}
                end={ridePost?.endLocationCoordinates}
            />
            <div className={cn("inner-content")}>
                {
                    isEdit && (
                        <Grid container justifyContent={"end"} marginBottom={1} spacing={1}>
                            {
                                errorDelete &&
                                <Alert severity="error">Chuyến đi đã được thực hiện</Alert>

                            }
                            <Button
                                onClick={() => navigate(routes.createRidePost,
                                    { state: { ridePost: ridePost } })}
                                variant="contained" color="success">
                                <EditIcon />
                                Chỉnh sửa
                            </Button>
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
                    isEdit ? (
                        <Grid size={12} container spacing={1} justifyContent={"end"}>
                            <Grid size={2}>
                                <Button variant="outlined" color="inherit" style={{ "width": "100%" }}>Hủy</Button>
                            </Grid>
                            <Grid size={2}>
                                <Button variant="contained" color="error"
                                    onClick={() => setShowWarningDelete(true)}
                                    style={{ "width": "100%" }}>Xóa</Button>
                            </Grid>
                        </Grid>
                    ) : (
                        <Grid size={12}>
                            <Button variant="contained" color="primary" style={{ "width": "100%" }}>Đặt chuyến</Button>
                        </Grid>
                    )
                }
            </div>
            <ModalWarningDelete
                onCLickAgree={handleDeleteRidePost}
                setShow={setShowWarningDelete}
                show={showWarningDelete}
            />
        </>
    )
}