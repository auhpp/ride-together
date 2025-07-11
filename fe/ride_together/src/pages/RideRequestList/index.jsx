import { Box, Grid, Tab, Tabs } from "@mui/material";
import style from "./RideRequestList.module.css";
import classNames from "classnames/bind";
import CustomTabPanel from "../../component/CustomTabPanel";
import { useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import RideRequestTabWait from "../../component/RideRequestTabWait";
import RideRequestTabFound from "../../component/RideRequestTabFound";
import RideRequestTabCancel from "../../component/RideRequestTabCancel";

const cn = classNames.bind(style);

export default function RideRequestList() {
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
                            <Tab label="Chờ tài xế" />
                            <Tab label="Đã tìm được tài xế" />
                            <Tab label="Đã hủy" />
                        </Tabs>
                    </Box>
                    <CustomTabPanel value={value} index={0}>
                        <RideRequestTabWait />
                    </CustomTabPanel>
                    <CustomTabPanel value={value} index={1}>
                        <RideRequestTabFound />
                    </CustomTabPanel>
                    <CustomTabPanel value={value} index={2}>
                        <RideRequestTabCancel />
                    </CustomTabPanel>
                </Box>
            </Grid>

        </>
    )
}