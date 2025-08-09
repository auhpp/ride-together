import { Box, Grid, Tab, Tabs } from "@mui/material";
import style from "./Trip.module.css";
import classNames from "classnames/bind";
import CustomTabPanel from "../../component/CustomTabPanel";
import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getMyInfo } from "../../services/userService";
import TripTabComplete from "../../component/TripTabComplete";
import TripTabWait from "../../component/TripTabWait";
import TripTabConfirm from "../../component/TripTabConfirm";
import { AuthContext } from "../../context/AuthContext";
import TripTabCancel from "../../component/TripTabCancel";

const cn = classNames.bind(style);

export default function Trip() {
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search)
    const value = searchParams.get("type") ? parseInt(searchParams.get("type")) : 0;
    const navigate = useNavigate()
    const { user } = useContext(AuthContext);
    //Change tab
    const handleChangeTab = (_, newType) => {
        navigate(`?type=${newType}`, { replace: true });
    };


    return (
        <>
            <Grid size={12} paddingBlock={4} paddingInline={2}>
                <Box sx={{ width: '100%' }}>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                        <Tabs value={value} onChange={handleChangeTab} aria-label="basic tabs example">
                            <Tab label="Chuyến đi chờ xác nhận" />
                            <Tab label="Chuyến đi đang thực hiện" />
                            <Tab label="Chuyến đi đã hoàn thành" />
                            <Tab label="Chuyến đi đã hủy" />
                        </Tabs>
                    </Box>
                    <CustomTabPanel value={value} index={0}>
                        <TripTabWait
                            user={user}
                        />
                    </CustomTabPanel>
                    <CustomTabPanel value={value} index={1}>
                        <TripTabConfirm
                            user={user}
                        />
                    </CustomTabPanel>
                    <CustomTabPanel value={value} index={2}>
                        <TripTabComplete
                            user={user}
                        />
                    </CustomTabPanel>
                    <CustomTabPanel value={value} index={3}>
                        <TripTabCancel
                            user={user}
                        />
                    </CustomTabPanel>
                </Box>
            </Grid>

        </>
    )
}