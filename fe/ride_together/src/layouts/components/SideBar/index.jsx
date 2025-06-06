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
import { Typography } from '@mui/material';
import { routes } from '../../../config/routes';
import { useNavigate } from 'react-router-dom'
import Avatar from '../../../component/Avatar';
import AvatarMaterial from '@mui/material/Avatar';
import LocalTaxiIcon from '@mui/icons-material/LocalTaxi';
import SearchIcon from '@mui/icons-material/Search';
import { getMyInfo } from '../../../services/userService';
import { getImage } from '../../../services/imageService';
const drawerWidth = 240;

export default function SideBar() {
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const [isClosing, setIsClosing] = React.useState(false);
    const navigate = useNavigate();
    const [avatarSrc, setAvatarSrc] = React.useState(undefined);
    const [user, setUser] = React.useState();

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

    // const handleDrawerToggle = () => {
    //     if (!isClosing) {
    //         setMobileOpen(!mobileOpen);
    //     }
    // };

    const drawers = [
        {
            id: 1,
            name: "Tìm chuyến",
            icon: <SearchIcon sx={{ width: "30px", height: "30px" }} />,
            route: routes.trip
        },
        {
            id: 2,
            name: "Tài xế",
            icon: <LocalTaxiIcon sx={{ width: "30px", height: "30px" }} />,
            route: routes.driver
        },
        {
            id: 3,
            name: "Tài khoản",
            icon: <Avatar
                avatarSrc={avatarSrc}
                setAvatarSrc={setAvatarSrc}
                isEdit={false} width={40} height={40} />,
            route: routes.profile
        }
    ]

    const drawer = (
        <div>
            <Toolbar style={{ padding: "26px 16px 16px" }}>
                <AvatarMaterial src={logo} sx={{ width: 70, height: 70 }} />
                <Typography fontWeight={600} textTransform={'uppercase'}>Ride together</Typography>
            </Toolbar>
            <List>
                {drawers.map((item, index) => (
                    <ListItem onClick={() => navigate(item.route)} key={item.id} disablePadding>
                        <ListItemButton>
                            <ListItemIcon style={{ "justifyContent": "center" }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText primary={item.name} />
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
            >
                <Drawer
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
                </Drawer>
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