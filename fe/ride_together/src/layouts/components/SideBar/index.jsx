import * as React from 'react';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Toolbar from '@mui/material/Toolbar';
import logo from "./../../../assets/images/logo_grey.png";
import { Badge, Typography } from '@mui/material';
import { routes } from '../../../config/routes';
import { useLocation, useNavigate } from 'react-router-dom'
import Avatar from '../../../component/Avatar';
import AvatarMaterial from '@mui/material/Avatar';
import LocalTaxiIcon from '@mui/icons-material/LocalTaxi';
import SearchIcon from '@mui/icons-material/Search';
import { getImage } from '../../../services/imageService';
import MapIcon from '@mui/icons-material/Map';
import LogoutIcon from '@mui/icons-material/Logout';
import { AuthContext } from '../../../context/AuthContext';
import TelegramIcon from '@mui/icons-material/Telegram';
import style from "./SIdebar.module.css";
import classNames from 'classnames/bind';
import NotificationsIcon from '@mui/icons-material/Notifications';
import useStompClient from '../../../hooks/useStompClient';
import { countUnSeenNotification } from '../../../services/notificationService';
import { countUnSeenMessage } from '../../../services/messageService';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';

const drawerWidth = 240;
const cn = classNames.bind(style)

export default function SideBar() {
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const [isClosing, setIsClosing] = React.useState(false);
    const navigate = useNavigate();
    const [avatarSrc, setAvatarSrc] = React.useState(undefined);
    const { user } = React.useContext(AuthContext);
    const { logoutAction, token } = React.useContext(AuthContext);
    const [numberOfNoti, setNumberOfNoti] = React.useState(0)
    const [numberOfMessage, setNumberOfMessage] = React.useState(0)
    const [countNoti, setCountNoti] = React.useState(new Date())
    const [countMessage, setCountMessage] = React.useState(new Date())
    const { client, connected } = useStompClient(token);
    const location = useLocation()
    const handleDrawerClose = () => {
        setIsClosing(true);
        setMobileOpen(false);
    };

    const handleDrawerTransitionEnd = () => {
        setIsClosing(false);
    };

    React.useEffect(() => {
        (async () => {
            if (user) {
                if (user.avatar) {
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
            }
        })();
    }, [user]
    )

    const fetchUnseenMessage = async () => {
        const data = await countUnSeenMessage();
        if (data.code == 200) {
            setNumberOfMessage(data.result)
        }
    }

    React.useEffect(
        () => {
            fetchUnseenMessage();
        }, [countMessage]
    )


    const fetchUnseenNoti = async () => {
        const data = await countUnSeenNotification();
        if (data.code == 200) {
            setNumberOfNoti(data.result)
        }
    }

    React.useEffect(
        () => {
            fetchUnseenNoti();
        }, [countNoti]
    )

    //subrice to receive messages in real-time
    React.useEffect(() => {
        if (
            client &&
            connected && user
        ) {
            client.subscribe(
                `/topic/newMessage/${user.email}`,
                (message) => {
                    setCountMessage(new Date())
                }
            );
        }
    }, [connected]);

    React.useEffect(() => {
        if (
            client &&
            connected && user
        ) {
            client.subscribe(
                `/topic/notification/update/${user.email}`,
                (message) => {
                    setCountNoti(new Date())
                }
            );
        }
    }, [connected]);

    React.useEffect(() => {
        if (
            client &&
            connected && user
        ) {
            client.subscribe(
                `/topic/notification/${user.email}`,
                (message) => {
                    setCountNoti(new Date())
                }
            );
        }
    }, [connected]);


    // const handleDrawerToggle = () => {
    //     if (!isClosing) {
    //         setMobileOpen(!mobileOpen);
    //     }
    // };


    const drawers = [
        {
            id: 1,
            name: "Tìm chuyến",
            route: routes.searchTrip,
            getIcon: (isActive) => (
                <SearchIcon sx={{ width: "30px", height: "30px" }} style={isActive ? { color: "white" } : {}} />
            ),
        },
        {
            id: 2,
            name: "Tài xế",
            route: routes.driver,
            getIcon: (isActive) => (
                <LocalTaxiIcon sx={{ width: "30px", height: "30px" }} style={isActive ? { color: "white" } : {}} />
            ),
        },
        {
            id: 3,
            name: "Chuyến đi",
            route: routes.trip,
            getIcon: (isActive) => (
                <MapIcon sx={{ width: "30px", height: "30px" }} style={isActive ? { color: "white" } : {}} />
            ),
        },
        {
            id: 4,
            name: "Bài đăng tìm tài xế",
            route: routes.rideRequestList,
            getIcon: (isActive) => (
                <TravelExploreIcon sx={{ width: "30px", height: "30px" }} style={isActive ? { color: "white" } : {}} />
            ),
        },
        {
            id: 5,
            name: "Tin nhắn",

            route: routes.chat,
            getIcon: (isActive) => (
                <Badge badgeContent={numberOfMessage} max={10} color="error">
                    <TelegramIcon sx={{ width: "30px", height: "30px" }} style={isActive ? { color: "white" } : {}} />
                </Badge>
            ),
        },
        {
            id: 6,
            name: "Thông báo",

            route: routes.notification,
            getIcon: (isActive) => (
                <Badge badgeContent={numberOfNoti} max={10} color="error">
                    <NotificationsIcon sx={{ width: "30px", height: "30px" }} style={isActive ? { color: "white" } : {}} />
                </Badge>
            ),
        },
        {
            id: 7,
            name: "Tài khoản",
            getIcon: () => (<Avatar
                avatarSrc={avatarSrc}
                setAvatarSrc={setAvatarSrc}
                isEdit={false} width={40} height={40} />),
            route: user && routes.profile.replace(":id", user.id),

        },
        {
            id: 8,
            name: "Đăng xuất",
            getIcon: () => <LogoutIcon />,
            onClick: logoutAction

        }
    ].map((nav) => {
        const isActive = location.pathname.includes(nav.route);
        return {
            ...nav,
            active: isActive,
            icon: nav.getIcon(isActive),
        };
    });

    const drawer = (
        <div>
            <Toolbar style={{ padding: "26px 16px 16px" }}>
                <AvatarMaterial src={logo} sx={{ width: 70, height: 70 }} />
                <Typography fontWeight={600} textTransform={'uppercase'}>Ride together</Typography>
            </Toolbar>
            <List style={{ marginInline: 2 }}>
                {drawers.map((item, index) => (
                    <ListItem onClick={() =>
                        item.onClick ? item.onClick() :
                            navigate(item.route)
                    } key={item.id} disablePadding style={item.active ? {
                        backgroundColor: "var(--primary-color)",
                        borderRadius: 8
                    } : { borderRadius: 8 }} >
                        <ListItemButton>
                            <ListItemIcon style={{ "justifyContent": "center" }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText style={item.active ? { color: "white" } : {}} primary={item.name} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
        </div>
    );


    return (
        <>
            {/* <AppBar
                position="fixed"
                sx={{
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    ml: { sm: `${drawerWidth}px` },
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { sm: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" noWrap component="div">
                        Responsive drawer
                    </Typography>
                </Toolbar>
            </AppBar> */}
            <Box
                component="nav"
                sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
                aria-label="mailbox folders"
                position={"relative"}
            >
                {/* <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onTransitionEnd={handleDrawerTransitionEnd}
                    onClose={handleDrawerClose}
                    sx={{
                        display: { xs: 'block', sm: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                    slotProps={{
                        root: {
                            keepMounted: true,
                        },
                    }}
                >
                    {drawer}
                </Drawer> */}
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                    open

                >
                    {drawer}
                </Drawer>
            </Box>

        </>
    );
}