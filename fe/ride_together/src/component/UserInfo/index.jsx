import { Grid, Rating, Typography } from "@mui/material";
import React, { useContext } from "react";
import classNames from "classnames/bind";
import style from "./UserInfo.module.css";
import BorderColorIcon from '@mui/icons-material/BorderColor';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { findUserById, getMyInfo, updateUser } from "../../services/userService";
import { AuthContext } from "../../context/AuthContext";
import SmsIcon from '@mui/icons-material/Sms';
import { useNavigate } from "react-router-dom";
import { routes } from "../../config/routes";
import LongMenu from "../LongMenu";
import { createConversation } from "../../services/conversationService";
const cn = classNames.bind(style);

export default function UserInfo({
    isAdmin,
    userId
}) {
    const [open, setOpen] = React.useState(false);
    const [user, setUser] = React.useState();
    const [biography, setBiography] = React.useState();
    const [isRefresh, setIsRefresh] = React.useState();
    const auth = useContext(AuthContext);
    const currentUser = auth.user
    const navigate = useNavigate();

    const handleChangePassword = async () => {
        if (isAdmin) navigate(routes.resetPasswordAdmin)
        else
            navigate(routes.password.replace(":id", currentUser.id))
    }
    //Options will display on header of group chat
    const options = [
        {
            label: "Đổi mật khẩu",
            onClick: handleChangePassword
        }

    ];
    //open update form
    const handleClickOpen = () => {
        setOpen(true);
    };

    //close update form
    const handleClose = () => {
        setOpen(false);
    };

    //Get user info
    React.useEffect(() => {
        (async () => {
            try {
                if (currentUser.id == userId) {
                    const data = await getMyInfo();
                    console.log("User info:", data);
                    if (data.code === 200) {
                        setUser(data.result)
                    }
                }
                else {
                    const userRes = await findUserById({
                        id: userId
                    });
                    if (userRes.code == 200) {
                        setUser(userRes.result)
                    }
                }
            } catch (error) {
                console.error("Error fetching user info:", error);
            }
        })();
    }, [isRefresh, userId]);

    //Update basic user info 
    async function handleSubmit() {
        try {
            const data = await updateUser({ id: user.id, biography: biography });
            console.log("update user = ", data)
            if (data.code == 200) {
                setIsRefresh(!isRefresh)
                handleClose()
            }
        } catch (error) {
            console.error("Error updating user info:", error);
        }
    };
    const navigationToChat = async () => {
        const data = await createConversation({
            type: "PRIVATE",
            userConversations: [
                {
                    role: "MEMBER",
                    userId: user?.id
                },
                {
                    role: "MEMBER",
                    userId: currentUser.id
                },
            ]
        });
        if (data.result) {
            navigate(routes.chat + "?conversation=" + data.result.id, { state: { user: user } })
        }
    }

    return (
        <>
            {
                user &&
                <div className={cn("inner-content")}>
                    <div className={cn("content-top")}>
                        <h3>{user?.fullName}</h3>
                        {
                            currentUser.id == userId &&
                            <Grid container justifyContent={"end"}>
                                <LongMenu
                                    options={options}
                                />
                            </Grid>
                        }
                    </div>
                    <Grid container direction="row"
                        spacing={1}
                        justifyContent="start" alignItems="center">
                        {
                            !isAdmin && (
                                <>
                                    <Rating name="read-only" value={user && user.rating} readOnly />
                                    <span className={cn("rating")}>{user.rating.toFixed(1)}</span>
                                </>
                            )
                        }
                        {
                            currentUser.id != userId &&
                            <Button
                                onClick={navigationToChat}
                                style={{ marginLeft: 2 }} variant="outlined" color="inherit" size="small">
                                <Grid container alignItems={"center"}>
                                    <SmsIcon />
                                    <Typography marginLeft={1} fontSize={14} textTransform={"none"}>Nhắn tin</Typography>
                                </Grid>
                            </Button>
                        }
                    </Grid>

                    {
                        currentUser.id == userId && !isAdmin && (
                            <Grid onClick={handleClickOpen}
                                style={{ "cursor": "pointer" }}
                                container spacing={1} justifyContent={"end"}>
                                <Typography variant="subtitle2"
                                    color="primary"
                                >Cập nhật giới thiệu</Typography>
                                <BorderColorIcon />
                            </Grid>
                        )
                    }
                    <p className={cn("introduce")}>{user?.biography}</p>
                </div >
            }
            {
                currentUser.id == userId &&
                <React.Fragment>
                    <Dialog
                        open={open}
                        onClose={handleClose}
                        maxWidth="sm"
                        fullWidth
                        slotProps={{
                            paper: {
                                component: 'form',
                                onSubmit: (event) => {
                                    event.preventDefault();
                                    const formData = new FormData(event.currentTarget);
                                    const formJson = Object.fromEntries(formData.entries());
                                    const email = formJson.email;
                                    console.log(email);
                                    handleClose();
                                },
                            },
                        }}
                    >
                        <DialogTitle>Cập nhật lời giới thiệu</DialogTitle>
                        <DialogContent>
                            <TextField
                                required
                                margin="dense"
                                id="name"
                                name="email"
                                label="Lời giới thiệu"
                                type="Text"
                                fullWidth
                                multiline
                                onChange={(e) => setBiography(e.target.value)}
                                rows={4}
                                value={biography}
                                variant="outlined"
                            />
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleClose} color="inherit">Hủy</Button>
                            <Button onClick={handleSubmit} color="error" variant="contained">Cập nhật</Button>
                        </DialogActions>
                    </Dialog>
                </React.Fragment>
            }
        </>
    )
}