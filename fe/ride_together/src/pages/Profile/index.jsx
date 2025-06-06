import { Alert, Box, Grid, Pagination, Tab, Tabs } from "@mui/material";
import style from "./Profile.module.css";
import Avatar from "../../component/Avatar";
import classNames from "classnames/bind";
import UserInfo from "../../component/UserInfo";
import React, { useEffect, useState } from "react";
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import UserInfoDetail from "../../component/UserInfoDetail";
import ContactInfo from "../../component/ContactInfo";
import VehicleForm from "../../component/VehicleForm";
import Vehicle from "../../component/Vehicle";
import { getVehicles } from "../../services/vehicleService";
import { findRidePost } from "../../services/ridePostService";
import { getMyInfo } from "../../services/userService";
import RidePostItem from "../../component/RidePostItem";
import { useLocation, useNavigate } from "react-router-dom";
import { getImage } from "../../services/imageService";
const cn = classNames.bind(style);

//create Tab
function CustomTabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`simple-tabpanel-${index}`}
            aria-labelledby={`simple-tab-${index}`}
            {...other}
        >
            {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
        </div>
    );
}

export default function Profile() {
    const [open, setOpen] = React.useState(false);
    const [vehicleOpen, setVehicleOpen] = React.useState(false);
    const [isUpdate, setIsUpdate] = useState(false)
    var [results, setResults] = useState([]);
    var [totalPage, setTotalPage] = useState(1);
    var [currentPage, setCurrentPage] = useState(1);
    var [pageSize, setPageSize] = useState(10);
    var [ridePosts, setRidePosts] = useState([]);
    var [totalPageRidePost, setTotalPageRidePost] = useState(1);
    var [currentPageRidePost, setCurrentPageRidePost] = useState(1);
    var [pageSizeRidePost, setPageSizeRidePost] = useState(10);
    const [user, setUser] = React.useState();
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search)
    const value = searchParams.get("type") ? parseInt(searchParams.get("type")) : 0;
    const navigate = useNavigate()
    const [vehicleError, setVehicleError] = useState()
    const [avatarSrc, setAvatarSrc] = React.useState(undefined);

    React.useEffect(() => {
        (async () => {
            if (user) {
                const avatarUrl = user.avatar;
                const lastSlashIndex = avatarUrl.lastIndexOf("/");
                const fileName = avatarUrl.substring(lastSlashIndex + 1);
                const image = await getImage({
                    folder: "AVATAR",
                    fileName: fileName,
                    userEmail: user.email
                });
                if (image) {
                    setAvatarSrc(image);
                }
            }
        })();
    }, [user]
    )

    //Change tab
    const handleChange = (event, newValue) => {
        navigate(
            `?${new URLSearchParams({
                type: newValue
            })}`
        )
    };

    //Get user info
    React.useEffect(() => {
        (async () => {
            try {
                const data = await getMyInfo();
                console.log("User info:", data);
                if (data.code === 200) {
                    setUser(data.result)
                }
            } catch (error) {
                console.error("Error fetching user info:", error);
            }
        })();
    }, []);

    //Get vehicles
    useEffect(() => {
        (async () => {
            try {
                const data = await getVehicles({
                    page: currentPage, size: pageSize
                });
                console.log("data ", data)
                if (data.result?.data) {
                    setResults(data.result?.data)
                    setTotalPage(data.result.totalPage)
                    setCurrentPage(data.result.currentPage)
                    setPageSize(data.result.pageSize)
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        })()
    }, [isUpdate, currentPage])

    //Pagination
    const handleChangePagination = (e, p) => {
        setCurrentPage(p);
    }

    //Get ride posts
    useEffect(() => {
        (async () => {
            try {
                if (user) {
                    const data = await findRidePost({
                        userId: user?.id,
                        page: currentPage, size: pageSize
                    });
                    console.log("data ride post ", data)
                    if (data.result?.data) {
                        setRidePosts(data.result?.data)
                        setTotalPageRidePost(data.result.totalPage)
                        setCurrentPageRidePost(data.result.currentPage)
                        setPageSizeRidePost(data.result.pageSize)
                    }
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        })()
    }, [currentPageRidePost, user])

    return (
        <>
            <Grid container spacing={2} className={cn("main-content")}>
                <Grid size={3} className={cn("avatar")}>
                    <Avatar
                        avatarSrc={avatarSrc}
                        setAvatarSrc={setAvatarSrc}
                        isEdit={true} width={100} height={100} />
                </Grid>
                <Grid size={9}>
                    <Grid size={12}>
                        <UserInfo refresh={isUpdate} />
                        <Box sx={{ width: '100%' }}>
                            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                                <Tabs value={value} onChange={handleChange} aria-label="basic tabs example">
                                    <Tab label="Giới thiệu" />
                                    <Tab label="Xe của bạn" />
                                    <Tab label="Bài đăng" />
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
                                <Grid container justifyContent={"end"}
                                    marginBottom={1} alignItems={"center"} spacing={2}
                                >
                                    {
                                        vehicleError &&
                                        <Alert severity="error">Xe này đã được hoạt động</Alert>
                                    }
                                    <AddCircleOutlineIcon
                                        titleAccess="Thêm xe"
                                        onClick={() => setVehicleOpen(true)}
                                        style={{ "cursor": "pointer" }} />
                                </Grid>
                                <Grid container>
                                    {
                                        results.map(
                                            (vehicle, index) => (
                                                <Grid container size={12}
                                                    key={vehicle.id}
                                                    className={cn("car-item")}
                                                    paddingBlock={0.5}
                                                    alignItems={"center"}
                                                    justifyContent={"space-between"}
                                                >
                                                    <Vehicle
                                                        vehicle={vehicle}
                                                        isUpdate={isUpdate}
                                                        setIsUpdate={setIsUpdate}
                                                        isEdit={true}
                                                        setError={setVehicleError}
                                                    />
                                                </Grid>
                                            )
                                        )
                                    }
                                </Grid>
                                {/* <!-- pagination --> */}
                                {
                                    results.length != 0 &&
                                    <Pagination
                                        count={totalPage}
                                        size="large"
                                        page={currentPage}
                                        shape="rounded"
                                        color="primary"
                                        onChange={handleChangePagination}
                                        className={cn("pagination")}
                                    />
                                }
                            </CustomTabPanel>
                            <CustomTabPanel value={value} index={2}>
                                {
                                    ridePosts.map(
                                        it => (
                                            <RidePostItem
                                                ridePost={it}
                                                isNavigate={true}
                                            />
                                        )
                                    )
                                }
                                {
                                    ridePosts.length != 0 &&
                                    <Pagination
                                        count={totalPageRidePost}
                                        size="large"
                                        page={currentPageRidePost}
                                        shape="rounded"
                                        color="primary"
                                        onChange={handleChangePagination}
                                        className={cn("pagination")}
                                    />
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