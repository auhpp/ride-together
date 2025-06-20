import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import classNames from "classnames/bind";
import style from "./UserInfoDetail.module.css";
import React, { useContext, useEffect, useState } from 'react';
import { FormControlLabel, Grid, MenuItem, Radio, RadioGroup, Typography } from '@mui/material';
import BorderColorIcon from '@mui/icons-material/BorderColor';
import { findUserById, getMyInfo, updateUser } from '../../services/userService';
import { GENDER } from '../../utils/enums';
import { formatDate } from '../../utils/formatDate';
import { AuthContext } from '../../context/AuthContext';

const cn = classNames.bind(style);

export default function UserInfoDetail({
    setRefresh, refresh, userId
}) {
    const [open, setOpen] = React.useState(false);
    const [isRefresh, setIsRefresh] = React.useState();
    const [refreshForm, setRefreshForm] = useState(false);

    const [user, setUser] = React.useState();
    const [userRequest, setUserRequest] = React.useState({
        fullName: "",
        address: "",
        dateOfBirth: "",
        drivingExperience: "",
        gender: ""
    });
    const auth = useContext(AuthContext);
    const currentUser = auth.user
    
    //Set value for user request
    useEffect(() => {
        if (user) {
            setUserRequest({
                fullName: user.fullName || "",
                gender: user.gender || "",
                dateOfBirth: user.dateOfBirth || "",
                address: user.address || "",
                drivingExperience: user.drivingExperience
            });
        }
    }, [user, refreshForm]);

    const onInputChange = (e) => {
        const { name, value } = e.target;
        setUserRequest((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    //open update form
    const handleClickOpen = () => {
        setOpen(true);
    };

    //close update form
    const handleClose = () => {
        setOpen(false);
        setRefreshForm(!refreshForm)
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
    }, [isRefresh]);

    //Update user info detail
    async function handleSubmit() {
        try {
            const data = await updateUser({
                id: user.id, fullName: userRequest.fullName, dateOfBirth: userRequest.dateOfBirth,
                drivingExperience: userRequest.drivingExperience, gender: userRequest.gender,
                phoneNumber: userRequest.phoneNumber, address: userRequest.address
            });
            console.log("update user = ", data)
            if (data.code == 200) {
                setIsRefresh(!isRefresh)
                handleClose()
                setRefresh(!refresh)
            }
        } catch (error) {
            console.error("Error updating user info:", error);
        }
    };

    return (
        <>
            {
                user && (
                    <>
                        <Grid container justifyContent={"space-between"}>
                            <h3>Thông tin cá nhân</h3>
                            {
                                currentUser.id == userId &&
                                <BorderColorIcon onClick={handleClickOpen} style={{ "cursor": "pointer" }} />
                            }
                        </Grid>
                        <div className={cn("info-item")}>
                            <Grid container>
                                <Grid container size={6} paddingBlock={0.5}>
                                    <Grid size={5}>Địa chỉ: </Grid>
                                    <Grid>{user?.address}</Grid>
                                </Grid>
                                <Grid container size={6} paddingBlock={0.5}>
                                    <Grid size={5}>Năm sinh:</Grid>
                                    <Grid>{user?.dateOfBirth && formatDate(user?.dateOfBirth)}</Grid>
                                </Grid>
                                <Grid container size={6} paddingBlock={0.5}>
                                    <Grid size={5}>Giới tính: </Grid>
                                    <Grid>{user?.gender && GENDER[user?.gender]}</Grid>
                                </Grid>
                                <Grid container size={6} paddingBlock={0.5}>
                                    <Grid size={5}>Kinh nghiệm lái xe: </Grid>
                                    <Grid>{user?.drivingExperience ? user?.drivingExperience + " năm" : ""}</Grid>
                                </Grid>
                            </Grid>
                        </div>
                        {
                            currentUser.id == userId &&
                            <React.Fragment>
                                <Dialog
                                    open={open}
                                    onClose={handleClose}
                                    maxWidth="sm"
                                    fullWidth
                                >
                                    <DialogTitle>Cập nhật lời giới thiệu</DialogTitle>
                                    <DialogContent>
                                        <Grid container size={12} marginBottom={1} alignItems={"center"}>
                                            <Typography>Họ tên</Typography>
                                            <TextField
                                                onChange={onInputChange}
                                                required
                                                margin="dense"
                                                id="name"
                                                name="fullName"
                                                type="Text"
                                                fullWidth
                                                value={userRequest?.fullName}
                                                variant="outlined"
                                            />
                                        </Grid>
                                        <Grid container size={12} marginBottom={1} alignItems={"center"}>
                                            <Typography>Địa chỉ</Typography>
                                            <TextField
                                                onChange={onInputChange}
                                                required
                                                margin="dense"
                                                id="name"
                                                name="address"
                                                type="Text"
                                                fullWidth
                                                variant="outlined"
                                                value={userRequest?.address}
                                            />
                                        </Grid>
                                        <Grid container size={12} marginBottom={1} alignItems={"center"}>

                                            <Typography>Năm sinh</Typography>

                                            <TextField
                                                onChange={onInputChange}
                                                required
                                                margin="dense"
                                                id="name"
                                                name="dateOfBirth"
                                                type="Date"
                                                fullWidth
                                                variant="outlined"
                                                value={userRequest?.dateOfBirth}
                                            />
                                        </Grid>

                                        <Grid container size={12} marginBottom={1} alignItems={"center"}>
                                            <Typography>Giới tính</Typography>
                                            <Grid size={12}>
                                                <RadioGroup
                                                    aria-labelledby="demo-radio-buttons-group-label"
                                                    name="gender"
                                                    onChange={onInputChange}
                                                    value={userRequest?.gender}
                                                >
                                                    <FormControlLabel value="FEMALE" control={<Radio />} label="Nữ" />
                                                    <FormControlLabel value="MALE" control={<Radio />} label="Nam" />
                                                </RadioGroup>
                                            </Grid>
                                        </Grid>
                                        <Grid container size={12} marginBottom={1} alignItems={"center"}>
                                            <Typography>Kinh nghiệm lái xe</Typography>
                                            <TextField
                                                onChange={onInputChange}
                                                onWheel={(e) => e.target.blur()}
                                                required
                                                margin="dense"
                                                id="name"
                                                name="drivingExperience"
                                                type="number"
                                                placeholder='Năm'
                                                fullWidth
                                                variant="outlined"
                                                value={userRequest?.drivingExperience}
                                            />
                                        </Grid>
                                    </DialogContent>
                                    <DialogActions>
                                        <Button onClick={handleClose} color='inherit'>Hủy</Button>
                                        <Button color='error' variant='contained'
                                            onClick={handleSubmit}
                                        >Cập nhật</Button>
                                    </DialogActions>
                                </Dialog>
                            </React.Fragment>
                        }
                    </>
                )
            }
        </>
    )
}