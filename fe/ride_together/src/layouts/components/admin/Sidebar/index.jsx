import { useLocation, useNavigate } from "react-router-dom";
import {
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Box,
    Divider,
    Toolbar
} from "@mui/material";

import logo from "../../../../assets/images/logo_grey.png";
import { routes } from "../../../../config/routes";
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import MapIcon from '@mui/icons-material/Map';

const drawerWidth = 240;

export default function Sidebar() {
    const location = useLocation();
    const navigate = useNavigate();

    const listNav = [
        {
            name: "Người dùng",
            link: routes.homeAdmin,
            icon: AccountBoxIcon,
        },
        {
            name: "Bài đăng chuyến đi",
            link: routes.searchRidePost,
            icon: MapIcon
        },
        {
            name: "Bài đăng tìm tài xế",
            link: routes.searchRideRequestAdmin,
            icon: TravelExploreIcon
        },
    ].map((nav) => {
        const isActive = location.pathname.startsWith(nav.link);
        return {
            ...nav,
            active: isActive,
        };
    });

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                [`& .MuiDrawer-paper`]: {
                    width: drawerWidth,
                    boxSizing: 'border-box',
                    backgroundColor: "#f8f9fa"
                },
            }}
        >
            <Toolbar>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%" }}>
                    <img src={logo} alt="Logo" style={{ width: 100, cursor: 'pointer' }} onClick={() => navigate('/')} />
                </Box>
            </Toolbar>
            <List style={{ marginInline: 2 }}>
                {listNav.map((nav, index) => {
                    // const isActive = location.pathname.includes(nav.link);
                    const Icon = nav.icon;

                    return (
                        <Box key={nav.name}>
                            <ListItem disablePadding style={nav.active ? {
                                backgroundColor: "var(--primary-color)",
                                borderRadius: 8,
                            } : {}}>
                                <ListItemButton
                                    onClick={() => navigate(nav.link)}
                                // sx={{
                                //     backgroundColor: isActive ? 'primary.main' : 'transparent',
                                //     color: isActive ? 'white' : 'text.primary',
                                //     '&:hover': {
                                //         backgroundColor: isActive ? 'primary.dark' : 'action.hover',
                                //     }
                                // }}
                                >
                                    <ListItemIcon
                                    //  sx={{ color: isActive ? 'white' : 'text.secondary' }}
                                    >
                                        <Icon style={nav.active ? { color: "white" } : {}} />
                                    </ListItemIcon>
                                    <ListItemText primary={nav.name} style={nav.active ? { color: "white" } : {}} />
                                </ListItemButton>
                            </ListItem>
                            {nav.divider && <Divider sx={{ my: 1 }} />}
                        </Box>
                    );
                })}
            </List>
        </Drawer>
    );
}
