import * as React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Grid } from '@mui/material';
import DoubleArrowIcon from '@mui/icons-material/DoubleArrow';
import { formatDate, formatDateTime } from '../../utils/formatDate';
import { VND } from '../../utils/formatNumber';
import Avatar from '../Avatar';
import StarRateIcon from '@mui/icons-material/StarRate';
import style from "./RidePostItem.module.css";
import classNames from "classnames/bind";
import { useNavigate } from 'react-router-dom';
import { routes } from '../../config/routes';
import { getMyInfo } from '../../services/userService';
import { getImage } from '../../services/imageService';
const cn = classNames.bind(style);

export default function RidePostItem({
    ridePost, isNavigate
}) {
    const [user, setUser] = React.useState()
    const [isEdit, setIsEdit] = React.useState()
    const [avatarSrc, setAvatarSrc] = React.useState(undefined);
    const navigate = useNavigate();
    React.useEffect(() => {
        (async () => {
            if (ridePost) {
                const avatarUrl = ridePost.user.avatar;
                const lastSlashIndex = avatarUrl.lastIndexOf("/");
                const fileName = avatarUrl.substring(lastSlashIndex + 1);
                const image = await getImage({
                    folder: "AVATAR",
                    fileName: fileName,
                    userEmail: ridePost.user.email
                });
                if (image) {
                    setAvatarSrc(image);
                }
            }
        })();
    }, []
    )
    //Get user info
    React.useEffect(() => {
        (async () => {
            try {
                const data = await getMyInfo();
                console.log("User info:", data);
                if (data.code === 200) {
                    setUser(data.result)
                    setIsEdit(data.result.id === ridePost.user.id)
                }
            } catch (error) {
                console.error("Error fetching user info:", error);
            }
        })();
    }, []);

    return (
        <>
            <Card
                onClick={() => isNavigate && navigate(routes.ridePostDetail.replace(":id", ridePost.id), { state: { isEdit: isEdit } })}
                className={cn('ride-post')} sx={{ minWidth: 275 }} style={{ marginBottom: "10px" }}>
                <CardContent>
                    <Grid container>
                        <Grid size={4}>
                            <Typography fontWeight={"bold"}>{ridePost?.startLocation}</Typography>
                        </Grid>
                        <Grid size={4} justifyContent={"center"} textAlign={"center"}>
                            <DoubleArrowIcon />
                        </Grid>
                        <Grid size={4}>
                            <Typography fontWeight={"bold"}>{ridePost?.endLocation}</Typography>
                        </Grid>
                    </Grid>
                    <Grid container marginTop={1}>
                        <Grid size={6} container>
                            <Grid size={4}>
                                <Typography className={cn('info-label')}>Ngày khởi hành: </Typography>
                            </Grid>
                            <Grid size={8}>
                                <Typography>{ridePost?.departureDate && formatDate(ridePost?.departureDate)}</Typography>
                            </Grid>
                        </Grid>
                        <Grid size={6} container>
                            <Grid size={4}>
                                <Typography className={cn('info-label')}>Giờ khởi hành: </Typography>
                            </Grid>
                            <Grid size={8}>
                                <Typography>{ridePost?.departureTime}</Typography>
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid container marginTop={1}>
                        <Grid size={6} container>
                            <Grid size={4}>
                                <Typography className={cn('info-label')}>Số ghế trống: </Typography>
                            </Grid>
                            <Grid size={8}>
                                <Typography>{ridePost?.seat}</Typography>
                            </Grid>
                        </Grid>
                        <Grid size={6} container>
                            <Grid size={4}>
                                <Typography className={cn('info-label')}>Giá: </Typography>
                            </Grid>
                            <Grid size={8}>
                                <Typography className={cn('price')}>{VND.format(ridePost?.pricePerKm)} đồng/km</Typography>
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid container marginTop={1}>
                        <Grid size={6} container>
                            <Grid size={4}>
                                <Typography className={cn('info-label')}>Ngày đăng: </Typography>
                            </Grid>
                            <Grid size={8}>
                                <Typography>{ridePost?.createdAt && formatDateTime(ridePost?.createdAt)}</Typography>
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid container marginTop={2}>
                        <Grid size={6} container alignItems={"center"} >
                            <Grid size={2}>
                                <Avatar
                                    setAvatarSrc={setAvatarSrc}
                                    avatarSrc={avatarSrc}
                                />
                            </Grid>
                            <Grid size={5}>
                                <Typography fontWeight={"bold"}>
                                    Hồ Phan Phi Âu
                                </Typography>
                            </Grid>
                            <Grid size={2} container spacing={1} alignItems={"center"}>
                                <Grid size="auto">
                                    <StarRateIcon className={cn('star')} />
                                </Grid>
                                <Grid size="auto">
                                    <Typography className={cn('rating')} fontWeight={"bold"}>
                                        5.0
                                    </Typography>
                                </Grid>

                            </Grid>
                        </Grid>
                    </Grid>
                </CardContent>
                <CardActions>

                </CardActions>
            </Card>
        </>
    )
}