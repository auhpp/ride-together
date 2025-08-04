import { Box, Grid, Tab, Tabs } from "@mui/material";
import style from "./Profile.module.css";
import Avatar from "../../component/Avatar";
import classNames from "classnames/bind";
import UserInfo from "../../component/UserInfo";
import React, { useContext, useEffect, useState } from "react";
import UserInfoDetail from "../../component/UserInfoDetail";
import ContactInfo from "../../component/ContactInfo";
import VehicleForm from "../../component/VehicleForm";
import { useLocation, useNavigate } from "react-router-dom";
import { getImage } from "../../services/imageService";
import CustomTabPanel from "../../component/CustomTabPanel";
import ProfileTabReview from "../../component/ProfileTabReview";
import ProfileTabRidePost from "../../component/ProfileTabRidePost";
import ProfileTabVehicle from "../../component/ProfileTabVehicle";
import { AuthContext } from "../../context/AuthContext";
import { findUserById } from "../../services/userService";
import ProfileTabRouteSubscription from "../../component/ProfileTabRouteSubscription";
const cn = classNames.bind(style);

export default function Profile() {
    const [vehicleOpen, setVehicleOpen] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [avatarSrc, setAvatarSrc] = useState(undefined);

    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const value = Number(searchParams.get("type") || 0);
    const id = location.pathname.substring(location.pathname.lastIndexOf("/") + 1)
    const auth = useContext(AuthContext);
    const currentUser = auth.user
    const [user, setUser] = React.useState();

    useEffect(
        () => {
            if (currentUser) {
                (async () => {
                    if (currentUser.id != id) {
                        const userRes = await findUserById({
                            id: id
                        });
                        if (userRes.code == 200) {
                            setUser(userRes.result)
                            if (userRes.result.avatar) {
                                const fileName = userRes.result.avatar.split("/").pop();
                                const image = await getImage({
                                    folder: "AVATAR",
                                    fileName,
                                    userEmail: userRes.result.email
                                });
                                if (image) setAvatarSrc(image);
                            }
                        }
                    }
                    else {
                        setUser(currentUser)
                        if (currentUser.avatar) {
                            const fileName = currentUser.avatar.split("/").pop();
                            const image = await getImage({
                                folder: "AVATAR",
                                fileName,
                                userEmail: currentUser.email
                            });
                            if (image) setAvatarSrc(image);
                        }
                    }
                })();
            }
        }, [id, currentUser]
    )

    //Change tab
    const handleChangeTab = (_, newType) => {
        navigate(`?type=${newType}`, { replace: true });
    };

    return (
        <>
            {
                user && (
                    <>
                        <Grid container
                            padding={3}
                            spacing={2} className={cn("main-content")}>
                            <Grid size={2} className={cn("avatar")}>
                                <Avatar
                                    avatarSrc={avatarSrc}
                                    setAvatarSrc={setAvatarSrc}
                                    isEdit={currentUser.id == id} width={100} height={100} />
                            </Grid>
                            <Grid size={10}>
                                <Grid size={12}>
                                    <UserInfo
                                        userId={id}
                                        refresh={isUpdate} />
                                    <Box sx={{ width: '100%' }}>
                                        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                                            <Tabs value={value} onChange={handleChangeTab} aria-label="basic tabs example">
                                                <Tab label="Giới thiệu" value={0} />
                                                {
                                                    currentUser.id == id &&
                                                    <Tab label="Xe của bạn" value={1} />
                                                }
                                                <Tab label="Bài đăng" value={2} />
                                                <Tab label="Đánh giá" value={3} />
                                                {
                                                    currentUser.id == id &&
                                                    <Tab label="Tuyến đăng ký" value={4} />
                                                }
                                            </Tabs>
                                        </Box>

                                        <CustomTabPanel value={value} index={0}>
                                            <UserInfoDetail
                                                refresh={isUpdate}
                                                setRefresh={setIsUpdate}
                                                userId={id}
                                            />
                                            <ContactInfo
                                                userId={id}
                                            />
                                        </CustomTabPanel>
                                        <CustomTabPanel value={value} index={1}>
                                            {
                                                currentUser.id == id &&
                                                <ProfileTabVehicle
                                                    user={user}
                                                />
                                            }
                                        </CustomTabPanel>
                                        <CustomTabPanel value={value} index={2}>
                                            <ProfileTabRidePost
                                                userId={id}
                                            />
                                        </CustomTabPanel>
                                        <CustomTabPanel value={value} index={3}>
                                            <ProfileTabReview
                                                userId={id}
                                            />
                                        </CustomTabPanel>
                                        <CustomTabPanel value={value} index={4}>
                                            {
                                                currentUser.id == id &&
                                                <ProfileTabRouteSubscription />
                                            }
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