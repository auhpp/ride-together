import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
    Avatar,
    Box,
    Button,
    Chip,
    Grid,
    Typography,
    Tabs,
    Tab,
    Paper,
    Alert,
    Rating
} from "@mui/material";
import { GENDER, UserStatus } from "../../../utils/enums";
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import StopIcon from '@mui/icons-material/Stop';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import { findUserById, updateUser } from "../../../services/userService";
import ModalWarningDelete from "../../../component/ModalWarningDelete";
import CustomTabPanel from "../../../component/CustomTabPanel";
import { getImage } from "../../../services/imageService";
import style from "./UserDetail.module.css"
import classNames from "classnames/bind";
import ProfileTabReview from "../../../component/ProfileTabReview";
import ProfileTabRidePost from "../../../component/ProfileTabRidePost";

const cn = classNames.bind(style)

export default function UserDetail() {
    const location = useLocation();
    const navigate = useNavigate();
    const userId = parseInt(location.pathname.split("/").pop());

    const [user, setUser] = useState();
    const [isUpdate, setIsUpdate] = useState(false);
    const [showWaringDelete, setShowWarningDelete] = useState(false);
    const [showDeleteError, setShowDeleteError] = useState(false);
    const [avatarSrc, setAvatarSrc] = useState(undefined)
    // get image
    useEffect(() => {
        (async () => {
            if (user) {
                const avatarUrl = user.avatar;
                const firstSlashIndex = avatarUrl.indexOf("/");
                const lastSlashIndex = avatarUrl.lastIndexOf("/");
                const fileName = avatarUrl.substring(lastSlashIndex + 1);
                const email = avatarUrl.substring(firstSlashIndex + 1, lastSlashIndex)
                const image = await getImage({
                    folder: "AVATAR",
                    fileName: fileName,
                    userEmail: email
                });
                if (image) {
                    setAvatarSrc(image);
                }
            }
        })();
    }, [user]
    )

    //Handle get a user by id
    const handleFindUserById = async () => {
        if (userId) {
            const data = await findUserById({ id: userId });
            if (data.code == 200) {
                setUser(data.result);
            }
        }
    }

    useEffect(() => {
        handleFindUserById()
    }, [userId, isUpdate]);

    //Handle update state of user
    const handleDelete = async () => {
        const newStatus = user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
        const data = await updateUser({ id: user.id, status: newStatus })
        if (data.code === 200) {
            setIsUpdate(!isUpdate);
        } else {
            setShowDeleteError(true);
        }
        setShowWarningDelete(false);
    };

    return (
        <>
            {
                user && (
                    <Box sx={{ padding: 2 }}>
                        {
                            showDeleteError &&
                            <Alert
                                variant="filled" onClose={() => setShowDeleteError(false)} severity="error">
                                Đã có lỗi! Vui lòng thử lại!
                            </Alert>
                        }
                        <Grid container justifyContent="space-between" alignItems="center" mb={2}>
                            <Grid item sx={{ cursor: 'pointer' }} onClick={() => navigate(-1)}>
                                <Box display="flex" alignItems="center">
                                    <ArrowBackIosIcon fontSize="small" />
                                    <Typography fontWeight="medium">QUAY LẠI</Typography>
                                </Box>
                            </Grid>
                            <Grid item>
                                <Button
                                    variant="contained"
                                    color={user?.status === "ACTIVE" ? "error" : "info"}
                                    size="small"
                                    onClick={() => setShowWarningDelete(true)}
                                    startIcon={user?.status === "ACTIVE" ? <StopIcon /> : <PlayCircleOutlineIcon />}
                                >
                                    {user?.status === "ACTIVE" ? "Ngừng hoạt động" : "Bật hoạt động"}
                                </Button>
                            </Grid>
                        </Grid>
                        <Grid container spacing={1}>
                            <Grid size={6}>
                                <Paper sx={{ p: 2, boxShadow: 2 }}>
                                    <Grid container spacing={2} alignItems="center">
                                        <Grid item>
                                            <Avatar src={avatarSrc} sx={{ width: 50, height: 50 }} />
                                        </Grid>
                                        <Grid item xs>
                                            <Typography variant="h6">{user?.fullName}</Typography>
                                            <Chip
                                                label={UserStatus[user?.status]?.name}
                                                color={UserStatus[user?.status]?.color}
                                                variant="outlined"
                                                size="small"
                                                sx={{ fontSize: '13px' }}
                                            />
                                            <Grid container direction="row"
                                                spacing={1}
                                                justifyContent="start" alignItems="center">
                                                <Rating name="read-only" value={user && user.rating} readOnly />
                                                <span className={cn("rating")}>{user?.rating.toFixed(1)}</span>
                                            </Grid>
                                        </Grid>
                                    </Grid>

                                    <Box mt={3}>
                                        <Grid container spacing={2}>
                                            <Grid item size={12} container>
                                                <Typography fontWeight={600}>Họ tên</Typography>
                                                <Typography>{user?.fullName}</Typography>
                                            </Grid>
                                            <Grid item size={12} container>
                                                <Typography fontWeight={600}>Email</Typography>
                                                <Typography>{user?.email}</Typography>
                                            </Grid>
                                            <Grid item size={12} container>
                                                <Typography fontWeight={600}>Số điện thoại</Typography>
                                                <Typography>{user?.phoneNumber}</Typography>
                                            </Grid>
                                            <Grid item size={12} container>
                                                <Typography fontWeight={600}>Giới tính</Typography>
                                                <Typography>{GENDER[user?.gender]}</Typography>
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </Paper>
                            </Grid>
                            <Grid size={6}>
                                <Paper sx={{ p: 2, boxShadow: 2 }}>
                                    <Tabs value={0} aria-label="tabs">
                                        <Tab label="Danh sách đánh giá" sx={{ fontSize: 12 }} />
                                    </Tabs>
                                    <CustomTabPanel value={0} index={0}>
                                        <ProfileTabReview userId={user?.id} />
                                    </CustomTabPanel>
                                </Paper>
                            </Grid>
                        </Grid>
                        <Grid marginTop={2}>
                            <Paper sx={{ p: 2, boxShadow: 2 }}>
                                <Tabs value={0} aria-label="tabs">
                                    <Tab label="Danh sách bài đăng" sx={{ fontSize: 12 }} />
                                </Tabs>
                                <CustomTabPanel value={0} index={0}>
                                    <ProfileTabRidePost
                                        userId={user?.id}
                                    />
                                </CustomTabPanel>
                            </Paper>
                        </Grid>
                        <ModalWarningDelete
                            message={user?.status === "ACTIVE"
                                ? "Bạn có chắc chắn muốn ngừng hoạt động tài khoản này"
                                : "Bạn có chắc chắn muốn bật hoạt động tài khoản này"
                            }
                            show={showWaringDelete}
                            setShow={setShowWarningDelete}
                            onCLickAgree={handleDelete}
                        />
                    </Box>

                )
            }
        </>
    );
}
