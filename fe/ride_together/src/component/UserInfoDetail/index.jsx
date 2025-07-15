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
    setRefresh, refresh, userId, isAdmin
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
                        <Grid container className={cn("title-row")}>
                            <h3>Thông tin cá nhân</h3>
                            {currentUser.id == userId && (
                                <BorderColorIcon onClick={handleClickOpen} style={{ cursor: "pointer" }} />
                            )}
                        </Grid>

                        <div className={cn("info-item")}>
                            <div className={cn("info-row")}>
                                <div className={cn("info-label")}>Địa chỉ:</div>
                                <div className={cn("info-value")}>{user?.address}</div>
                            </div>
                            <div className={cn("info-row")}>
                                <div className={cn("info-label")}>Năm sinh:</div>
                                <div className={cn("info-value")}>{user?.dateOfBirth && formatDate(user.dateOfBirth)}</div>
                            </div>
                            <div className={cn("info-row")}>
                                <div className={cn("info-label")}>Giới tính:</div>
                                <div className={cn("info-value")}>{GENDER[user?.gender]}</div>
                            </div>
                            {
                                !isAdmin &&
                                <div className={cn("info-row")}>
                                    <div className={cn("info-label")}>Kinh nghiệm lái xe:</div>
                                    <div className={cn("info-value")}>
                                        {user?.drivingExperience ? `${user.drivingExperience} năm` : ""}
                                    </div>
                                </div>
                            }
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
                                    <DialogTitle className={cn("dialog-title")}>Cập nhật thông tin</DialogTitle>
                                    <DialogContent className={cn("dialog-content")}>
                                        <div className={cn("dialog-field")}>
                                            <Typography variant="subtitle2">Họ tên</Typography>
                                            <TextField
                                                onChange={onInputChange}
                                                name="fullName"
                                                fullWidth
                                                value={userRequest?.fullName}
                                                variant="outlined"
                                                size="small"
                                            />
                                        </div>
                                        <div className={cn("dialog-field")}>
                                            <Typography variant="subtitle2">Địa chỉ</Typography>
                                            <TextField
                                                onChange={onInputChange}
                                                name="address"
                                                fullWidth
                                                value={userRequest?.address}
                                                variant="outlined"
                                                size="small"
                                            />
                                        </div>
                                        <div className={cn("dialog-field")}>
                                            <Typography variant="subtitle2">Năm sinh</Typography>
                                            <TextField
                                                onChange={onInputChange}
                                                name="dateOfBirth"
                                                type="date"
                                                fullWidth
                                                value={userRequest?.dateOfBirth}
                                                variant="outlined"
                                                size="small"
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </div>
                                        <div className={cn("dialog-field")}>
                                            <Typography variant="subtitle2">Giới tính</Typography>
                                            <RadioGroup
                                                name="gender"
                                                onChange={onInputChange}
                                                value={userRequest?.gender}
                                                row
                                            >
                                                <FormControlLabel value="FEMALE" control={<Radio />} label="Nữ" />
                                                <FormControlLabel value="MALE" control={<Radio />} label="Nam" />
                                            </RadioGroup>
                                        </div>
                                        {
                                            !isAdmin &&
                                            <div className={cn("dialog-field")}>
                                                <Typography variant="subtitle2">Kinh nghiệm lái xe</Typography>
                                                <TextField
                                                    onChange={onInputChange}
                                                    onWheel={(e) => e.target.blur()}
                                                    name="drivingExperience"
                                                    type="number"
                                                    placeholder="Số năm"
                                                    fullWidth
                                                    variant="outlined"
                                                    size="small"
                                                    value={userRequest?.drivingExperience}
                                                    inputProps={{ min: 0 }}
                                                />
                                            </div>
                                        }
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