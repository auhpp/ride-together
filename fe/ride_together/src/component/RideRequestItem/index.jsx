import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Grid } from '@mui/material';
import DoubleArrowIcon from '@mui/icons-material/DoubleArrow';
import { formatDate, formatDateTime } from '../../utils/formatDate';
import Avatar from '../Avatar';
import StarRateIcon from '@mui/icons-material/StarRate';
import style from "./RideRequestItem.module.css";
import classNames from "classnames/bind";
import { useNavigate } from 'react-router-dom';
import { routes } from '../../config/routes';
import { getImage } from '../../services/imageService';
import { RIDE_REQUEST_STATUS } from '../../utils/enums';
import { AuthContext } from '../../context/AuthContext';
import { useContext, useEffect, useState } from 'react';
import SmsIcon from '@mui/icons-material/Sms';
import { createConversation } from '../../services/conversationService';

const cn = classNames.bind(style);

export default function RideRequestItem({
    rideRequest, onNavigate, booking, isNavigate
}) {
    const [isEdit, setIsEdit] = useState()
    const [avatarSrc, setAvatarSrc] = useState(undefined);
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    //Set is edit
    useEffect(() => {
        if (user && rideRequest?.user) {
            setIsEdit(user.id === rideRequest.user.id);
        }
    }, [user, rideRequest]);

    //get image
    useEffect(() => {
        (async () => {
            if (rideRequest) {
                const avatarUrl = rideRequest?.user.avatar;
                const lastSlashIndex = avatarUrl.lastIndexOf("/");
                const fileName = avatarUrl.substring(lastSlashIndex + 1);
                const image = await getImage({
                    folder: "AVATAR",
                    fileName: fileName,
                    userEmail: rideRequest.user.email
                });
                if (image) {
                    setAvatarSrc(image);
                }
            }
        })();
    }, [rideRequest]
    )

    //Handle navigate to user profile
    const navigateToProfile = (e) => {
        e.stopPropagation()
        if (rideRequest)
            navigate(routes.profile.replace(":id", rideRequest.user.id))
    }

    const navigationToChat = async () => {
        const data = await createConversation({
            type: "PRIVATE",
            userConversations: [
                {
                    role: "MEMBER",
                    userId: user?.id
                },
                {
                    role: "MEMBER",
                    userId: rideRequest.user.id
                },
            ]
        });
        if (data.result) {
            navigate(routes.chat + "?conversation=" + data.result.id, { state: { user: rideRequest.user } })
        }
    }


    return (
        <>
            {
                rideRequest &&
                <div
                    onClick={() => {
                        if (isNavigate) {
                            onNavigate ? onNavigate() :
                                navigate(routes.rideRequestDetail.replace(":id", rideRequest.id),
                                    { state: { isEdit: isEdit } })
                        }
                    }
                    }
                    className={cn('ride-post')} sx={{ minWidth: 275 }} style={{ marginBottom: "10px" }}>
                    <CardContent>
                        <Grid container size={12} >
                            <Grid size={12} textAlign={"end"}>
                                <Typography fontWeight={"bold"}
                                    color={RIDE_REQUEST_STATUS[rideRequest.status].color}
                                    textTransform={"uppercase"}
                                >{RIDE_REQUEST_STATUS[rideRequest.status].name}</Typography>
                            </Grid>
                        </Grid>
                        <Grid container>
                            <Grid size={4}>
                                <Typography fontWeight={"bold"}>{rideRequest?.startLocation.name}</Typography>
                            </Grid>
                            <Grid size={4} justifyContent={"center"} textAlign={"center"}>
                                <DoubleArrowIcon />
                            </Grid>
                            <Grid size={4}>
                                <Typography fontWeight={"bold"}>{rideRequest?.endLocation.name}</Typography>
                            </Grid>
                        </Grid>
                        <Grid container marginTop={1}>
                            <Grid size={6} container>
                                <Grid size={4}>
                                    <Typography className={cn('info-label')}>Ngày khởi hành </Typography>
                                </Grid>
                                <Grid size={8}>
                                    <Typography>{rideRequest?.departureDate && formatDate(rideRequest?.departureDate)}</Typography>
                                </Grid>
                            </Grid>
                            <Grid size={6} container>
                                <Grid size={4}>
                                    <Typography className={cn('info-label')}>Số ghế </Typography>
                                </Grid>
                                <Grid size={8}>
                                    <Typography>{rideRequest?.seat}</Typography>
                                </Grid>
                            </Grid>
                        </Grid>
                        <Grid container marginTop={1}>
                            <Grid size={6} container>
                                <Grid size={4}>
                                    <Typography className={cn('info-label')}>Ngày đăng </Typography>
                                </Grid>
                                <Grid size={8}>
                                    <Typography>{rideRequest?.createdAt && formatDateTime(rideRequest?.createdAt)}</Typography>
                                </Grid>
                            </Grid>
                            {
                                rideRequest?.status == "CANCEL" &&
                                <Grid size={6} container>
                                    <Grid size={4}>
                                        <Typography className={cn('info-label')}>Người hủy </Typography>
                                    </Grid>
                                    <Grid size={8}>
                                        <Typography>{rideRequest?.canceler == "ADMIN" ? "Người quản trị" : "Bạn"}</Typography>
                                    </Grid>
                                </Grid>
                            }
                        </Grid>
                        {
                            rideRequest &&
                            <Grid container marginTop={2}>
                                <Grid size={6}
                                    onClick={navigateToProfile}
                                    container alignItems={"center"} >
                                    <Grid size={2}>
                                        <Avatar
                                            setAvatarSrc={setAvatarSrc}
                                            avatarSrc={avatarSrc}
                                        />
                                    </Grid>
                                    <Grid size={5}>
                                        <Typography fontWeight={"bold"}>
                                            {rideRequest.user.fullName}
                                        </Typography>
                                    </Grid>
                                    <Grid size={2} container spacing={1} alignItems={"center"}>
                                        <Grid size="auto">
                                            <StarRateIcon className={cn('star')} />
                                        </Grid>
                                        <Grid size="auto">
                                            <Typography className={cn('rating')} fontWeight={"bold"}>
                                                {rideRequest.user.rating.toFixed(1)}
                                            </Typography>
                                        </Grid>
                                    </Grid>
                                    {
                                        !isEdit && user.role.name !== "ADMIN" &&
                                        <Grid size="auto">
                                            <Button
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    navigationToChat()
                                                }
                                                }
                                                style={{ marginLeft: 2 }} variant="outlined" color="primary" size="small">
                                                <Grid container alignItems={"center"}>
                                                    <SmsIcon />
                                                    <Typography marginLeft={1} fontSize={14} textTransform={"none"}>Nhắn tin</Typography>
                                                </Grid>
                                            </Button>
                                        </Grid>
                                    }
                                </Grid>
                            </Grid>
                        }
                    </CardContent>
                </div>
            }
        </>
    )
}