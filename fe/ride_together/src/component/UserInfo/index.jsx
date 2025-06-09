import { Grid, Rating, Typography } from "@mui/material";
import React from "react";
import classNames from "classnames/bind";
import style from "./UserInfo.module.css";
import BorderColorIcon from '@mui/icons-material/BorderColor';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { getMyInfo, updateUser } from "../../services/userService";
const cn = classNames.bind(style);

export default function UserInfo({
    refresh
}) {
    const [value, setValue] = React.useState(0);
    const [open, setOpen] = React.useState(false);
    const [user, setUser] = React.useState();
    const [biography, setBiography] = React.useState();
    const [isRefresh, setIsRefresh] = React.useState();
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
                const data = await getMyInfo();
                console.log("User info:", data);
                if (data.code === 200) {
                    setUser(data.result)
                    setBiography(data.result.biography)
                }
            } catch (error) {
                console.error("Error fetching user info:", error);
            }
        })();
    }, [isRefresh, refresh]);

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
    return (
        <>
            {
                user &&
                <div className={cn("inner-content")}>
                    <h3>{user?.fullName}</h3>
                    <Grid container direction="row"
                        spacing={1}
                        justifyContent="start" alignItems="center">
                        <Rating name="read-only" value={user && user.rating} readOnly />
                        <span className={cn("rating")}>{user?.rating.toFixed(1)}</span>
                    </Grid>
                    <Grid onClick={handleClickOpen}
                        style={{ "cursor": "pointer" }}
                        container spacing={1} justifyContent={"end"}>
                        <Typography variant="subtitle2"
                            color="primary"
                        >Cập nhật giới thiệu</Typography>
                        <BorderColorIcon />
                    </Grid>
                    <p className={cn("introduce")}>{user?.biography}</p>
                </div>
            }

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
        </>
    )
}