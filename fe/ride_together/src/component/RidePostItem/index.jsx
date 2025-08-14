import * as React from 'react';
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
import { getImage } from '../../services/imageService';
import { BOOKING_STATUS, RIDE_POST_STATUS } from '../../utils/enums';
import { AuthContext } from '../../context/AuthContext';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import { createConversation } from '../../services/conversationService';
const cn = classNames.bind(style);

export default function RidePostItem({
    ridePost, onNavigate, booking, isNavigate
}) {
    const [isEdit, setIsEdit] = React.useState()
    const [avatarSrc, setAvatarSrc] = React.useState(undefined);
    const navigate = useNavigate();
    const { user } = React.useContext(AuthContext);

    React.useEffect(
        () => {
            setIsEdit(user.id == ridePost.user.id)
        }, [user]
    )

    //get image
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

    const navigateToProfile = (e) => {
        e.stopPropagation()
        if (ridePost)
            navigate(routes.profile.replace(":id", ridePost.user.id))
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
                    userId: ridePost.user.id
                },
            ]
        });
        if (data.result) {
            navigate(routes.chat + "?conversation=" + data.result.id, { state: { user: ridePost.user } })
        }
    }
    return (
        <>
            <div
                onClick={() => {
                    if (isNavigate) {
                        onNavigate ? onNavigate() :
                            navigate(routes.ridePostDetail.replace(":id", ridePost.id), { state: { isEdit: isEdit } })
                    }
                }
                }
                className={cn('ride-post')} sx={{ minWidth: 275 }} style={{ marginBottom: "10px" }}>
                <CardContent>
                    <Grid container>
                        {
                            booking ?
                                <Grid container size={12} justifyContent={"space-between"}>
                                    <Grid size={6}>
                                        <Typography
                                            color='info'
                                        >Mã đặt: {booking.id}</Typography>
                                        <Typography
                                            color='info'
                                        >Ngày đặt: {formatDateTime(booking.createdAt)}</Typography>
                                    </Grid>
                                    <Grid size={6} textAlign={"end"}>
                                        <Typography fontWeight={"bold"}
                                            color='error'
                                            textTransform={"uppercase"}
                                        >{BOOKING_STATUS[booking.status]}</Typography>
                                    </Grid>
                                </Grid>
                                : (
                                    <>
                                        <Grid container size={12} >
                                            <Grid size={12} textAlign={"end"}>
                                                <Typography fontWeight={"bold"}
                                                    color={RIDE_POST_STATUS[ridePost.status].color}
                                                    textTransform={"uppercase"}
                                                >{RIDE_POST_STATUS[ridePost.status].name}</Typography>
                                            </Grid>
                                        </Grid>
                                    </>
                                )
                        }
                    </Grid>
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
                                <Typography className={cn('info-label')}>Ngày khởi hành </Typography>
                            </Grid>
                            <Grid size={8}>
                                <Typography>{ridePost?.departureDate && formatDate(ridePost?.departureDate)}</Typography>
                            </Grid>
                        </Grid>
                        <Grid size={6} container>
                            <Grid size={4}>
                                <Typography className={cn('info-label')}>Giờ khởi hành </Typography>
                            </Grid>
                            <Grid size={8}>
                                <Typography>{ridePost?.departureTime}</Typography>
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid container marginTop={1}>
                        <Grid size={6} container>
                            <Grid size={4}>
                                <Typography className={cn('info-label')}>Số ghế trống </Typography>
                            </Grid>
                            <Grid size={8}>
                                <Typography>{ridePost?.seatAvailable + "/" + ridePost?.seat}</Typography>
                            </Grid>
                        </Grid>
                        <Grid size={6} container>
                            <Grid size={4}>
                                <Typography className={cn('info-label')}>Giá </Typography>
                            </Grid>
                            <Grid size={8}>
                                <Typography className={cn('price')}>
                                    {
                                        ridePost?.priceType == "NEGOTIATED" ? "Thỏa thuận" :
                                            <>
                                                {
                                                    ridePost?.priceType == "PER_KILOMETER" ?
                                                        <>
                                                            {VND.format(ridePost?.price)} đồng/km
                                                        </> :
                                                        <>
                                                            {VND.format(ridePost?.price)} đồng
                                                        </>
                                                }
                                            </>
                                    }
                                </Typography>
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid container marginTop={1}>
                        <Grid size={6} container>
                            <Grid size={4}>
                                <Typography className={cn('info-label')}>Ngày đăng </Typography>
                            </Grid>
                            <Grid size={8}>
                                <Typography>{ridePost?.createdAt && formatDateTime(ridePost?.createdAt)}</Typography>
                            </Grid>
                        </Grid>
                        {
                            booking && booking.status == "CANCEL" &&
                            <Grid size={6} container>
                                <Grid size={4}>
                                    <Typography className={cn('info-label')}>Người hủy </Typography>
                                </Grid>
                                <Grid size={8}>
                                    <Typography>{booking.canceler == "OWNER" ? "Tài xế" : "Bạn"}</Typography>
                                </Grid>
                            </Grid>
                        }
                        {
                            ridePost.status == "CANCELLED" &&
                            <Grid size={6} container>
                                <Grid size={4}>
                                    <Typography className={cn('info-label')}>Người hủy </Typography>
                                </Grid>
                                <Grid size={8}>
                                    <Typography>{ridePost.canceler == "ADMIN" ? "Người quản trị" : "Bạn"}</Typography>
                                </Grid>
                            </Grid>
                        }
                    </Grid>
                    {
                        ridePost &&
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
                                        {ridePost.user.fullName}
                                    </Typography>
                                </Grid>
                                <Grid size={2} container spacing={1} alignItems={"center"}>
                                    <Grid size="auto">
                                        <StarRateIcon className={cn('star')} />
                                    </Grid>
                                    <Grid size="auto">
                                        <Typography className={cn('rating')} fontWeight={"bold"}>
                                            {ridePost.user.rating.toFixed(1)}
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
                                            style={{ marginLeft: 2 }} variant="outlined" color="inherit" size="small">
                                            <Grid container alignItems={"center"}>
                                                <QuestionAnswerIcon />
                                                {/* <Typography marginLeft={1} fontSize={14} textTransform={"none"}>Nhắn tin</Typography> */}
                                            </Grid>
                                        </Button>
                                    </Grid>
                                }
                            </Grid>
                        </Grid>
                    }
                </CardContent>
                <CardActions>

                </CardActions>
            </div>
        </>
    )
}