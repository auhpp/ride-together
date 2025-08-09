import { Button, Grid, Typography } from "@mui/material";
import Avatar from "../Avatar";
import { getImage } from "../../services/imageService";
import React, { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import { useNavigate } from "react-router-dom";
import { routes } from "../../config/routes";

export default function CustomerItem({
    customer, ridePost, booking
}) {
    const [avatarSrc, setAvatarSrc] = React.useState(undefined);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate()
    //get image
    React.useEffect(() => {
        (async () => {
            if (customer) {
                const avatarUrl = customer.avatar;
                const lastSlashIndex = avatarUrl.lastIndexOf("/");
                const fileName = avatarUrl.substring(lastSlashIndex + 1);
                const image = await getImage({
                    folder: "AVATAR",
                    fileName: fileName,
                    userEmail: customer.email
                });
                if (image) {
                    setAvatarSrc(image);
                }
            }
        })();
    }, []
    )
    return (
        <>
            <Grid container size={9}>
                <Grid
                    container
                    justifyContent={"center"}
                    size={2}
                    alignItems={"center"}
                >
                    <Avatar
                        avatarSrc={avatarSrc}
                    />
                </Grid>
                <Grid size={9} container spacing={1} alignItems={'center'}>
                    <Grid >
                        <div>{customer.fullName}</div>
                        <div>{customer.email}</div>
                    </Grid>
                    {
                        user?.id == ridePost.user.id && user?.role.name !== "ADMIN" &&
                        <Grid size="auto">
                            <Button
                                onClick={() => navigate(routes.chat, { state: { user: customer } })}
                                style={{ marginLeft: 2 }} variant="outlined" color="inherit" size="small">
                                <Grid container alignItems={"center"}>
                                    <QuestionAnswerIcon />
                                    {/* <Typography marginLeft={1} fontSize={14} textTransform={"none"}>Nhắn tin</Typography> */}
                                </Grid>
                            </Button>
                        </Grid>
                    }
                    {
                        booking && (
                            <Grid size="auto" marginLeft={1}>
                                <Typography fontWeight={"bold"} color="error">
                                    Mã đặt: {booking.id}
                                </Typography>
                                <Typography fontWeight={"bold"} color="error">
                                    Số chỗ đặt: {booking.seat}
                                </Typography>
                            </Grid>
                        )
                    }
                </Grid>
            </Grid>
        </>
    )
}