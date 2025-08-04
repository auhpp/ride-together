import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    AppBar,
    Toolbar,
    Box,
    Chip,
    Menu,
    MenuItem,
    Divider,
    Typography,
    Avatar
} from "@mui/material";
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';

import { routes } from "../../../../config/routes";
import { AuthContext } from "../../../../context/AuthContext";
import { getImage } from "../../../../services/imageService";

export default function Header() {
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);
    const navigate = useNavigate();
    const { user, logoutAction } = useContext(AuthContext);
    const [avatarSrc, setAvatarSrc] = useState(undefined)
    // get image
    useEffect(() => {
        (async () => {
            if (user && user?.avatar) {
                const avatarUrl = user?.avatar;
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
    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    return (
        <AppBar
            position="static"
            elevation={0}
            sx={{
                backgroundColor: 'white',
                boxShadow: "rgba(0, 0, 0, 0.05) 0px 1px 2px 0px",
                zIndex: (theme) => theme.zIndex.drawer + 1,
            }}
        >
            <Toolbar
                sx={{
                    display: 'flex',
                    justifyContent: 'end',
                    minHeight: '70px',
                }}
            >
                <Box>
                    <Chip
                        avatar={<Avatar src={avatarSrc} alt={user?.userName} />}
                        label={<Typography fontSize={13}>{user?.fullName}</Typography>}
                        variant="outlined"
                        onClick={handleMenuOpen}
                        sx={{
                            cursor: 'pointer',
                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                        }}
                    />
                    <Menu
                        anchorEl={anchorEl}
                        open={open}
                        onClose={handleMenuClose}
                        PaperProps={{
                            elevation: 2,
                            sx: { width: 200 }
                        }}
                    >
                        <MenuItem onClick={() => {
                            navigate(routes.profileAdmin.replace(":id", user.id));
                            handleMenuClose();
                        }}>
                            <PersonIcon fontSize="small" sx={{ mr: 1 }} />
                            Tài khoản
                        </MenuItem>
                        <Divider />
                        <MenuItem onClick={() => {
                            logoutAction();
                            handleMenuClose();
                        }}>
                            <LogoutIcon fontSize="small" sx={{ mr: 1 }} />
                            Đăng xuất
                        </MenuItem>
                    </Menu>
                </Box>
            </Toolbar>
        </AppBar>
    );
}
