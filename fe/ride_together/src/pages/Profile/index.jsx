import { Box, Grid, Tab, Tabs } from "@mui/material";
import style from "./Profile.module.css";
import Avatar from "../../component/Avatar";
import classNames from "classnames/bind";
import UserInfo from "../../component/UserInfo";
import { useContext, useEffect, useState } from "react";
import UserInfoDetail from "../../component/UserInfoDetail";
import ContactInfo from "../../component/ContactInfo";
import VehicleForm from "../../component/VehicleForm";
import { getMyInfo } from "../../services/userService";
import { useLocation, useNavigate } from "react-router-dom";
import { getImage } from "../../services/imageService";
import CustomTabPanel from "../../component/CustomTabPanel";
import ProfileTabReview from "../../component/ProfileTabReview";
import ProfileTabRidePost from "../../component/ProfileTabRidePost";
import ProfileTabVehicle from "../../component/ProfileTabVehicle";
import { AuthContext } from "../../context/AuthContext";
const cn = classNames.bind(style);



export default function Profile() {
    const [vehicleOpen, setVehicleOpen] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [avatarSrc, setAvatarSrc] = useState(undefined);

    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const value = Number(searchParams.get("type") || 0);
    const { user } = useContext(AuthContext);

    //Get image
    useEffect(() => {
        if (user) {
            (async () => {
                const fileName = user.avatar.split("/").pop();
                const image = await getImage({
                    folder: "AVATAR",
                    fileName,
                    userEmail: user.email
                });
                if (image) setAvatarSrc(image);
            })();
        }
    }, [user]);

    //Change tab
    const handleChangeTab = (_, newType) => {
        navigate(`?type=${newType}`, { replace: true });
    };

    return (
        <>
            {
                user && (
                    <>
                        <Grid container spacing={2} className={cn("main-content")}>
                            <Grid size={2} className={cn("avatar")}>
                                <Avatar
                                    avatarSrc={avatarSrc}
                                    setAvatarSrc={setAvatarSrc}
                                    isEdit={true} width={100} height={100} />
                            </Grid>
                            <Grid size={10}>
                                <Grid size={12}>
                                    <UserInfo refresh={isUpdate} />
                                    <Box sx={{ width: '100%' }}>
                                        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                                            <Tabs value={value} onChange={handleChangeTab} aria-label="basic tabs example">
                                                <Tab label="Giới thiệu" />
                                                <Tab label="Xe của bạn" />
                                                <Tab label="Bài đăng" />
                                                <Tab label="Đánh giá" />
                                            </Tabs>
                                        </Box>

                                        <CustomTabPanel value={value} index={0}>
                                            <UserInfoDetail
                                                refresh={isUpdate}
                                                setRefresh={setIsUpdate}
                                            />
                                            <ContactInfo />
                                        </CustomTabPanel>
                                        <CustomTabPanel value={value} index={1}>
                                            <ProfileTabVehicle
                                                user={user}
                                            />
                                        </CustomTabPanel>
                                        <CustomTabPanel value={value} index={2}>
                                            <ProfileTabRidePost
                                                user={user}
                                            />
                                        </CustomTabPanel>
                                        <CustomTabPanel value={value} index={3}>
                                            <ProfileTabReview
                                                user={user}
                                            />
                                        </CustomTabPanel>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Grid>
                        <VehicleForm
                            open={vehicleOpen}
                            setOpen={setVehicleOpen}
                            isUpdate={isUpdate}
                            setIsUpdate={setIsUpdate}
                        />
                    </>
                )
            }
        </>
    )
}