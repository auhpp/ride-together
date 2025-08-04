import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import classNames from "classnames/bind";
import style from "./ContactInfoForm.module.css";
import React, { useContext, useEffect, useState } from 'react';
import { Grid } from '@mui/material';
import BorderColorIcon from '@mui/icons-material/BorderColor';
import { findUserById, getMyInfo, updateUser } from '../../services/userService';
import { isPhoneNumber } from '../../utils/validate';
import { AuthContext } from '../../context/AuthContext';

const cn = classNames.bind(style);

export default function ContactInfoForm({ open, setOpen, setUser }) {
    const [isRefresh, setIsRefresh] = React.useState();
    const [userRequest, setUserRequest] = React.useState({
        phoneNumber: ""
    });
    const [refreshForm, setRefreshForm] = useState(false);
    const [error, setError] = useState({
        phoneNumber: ''
    });
    const { user } = useContext(AuthContext);

    //Set value for user request
    const onInputChange = (e) => {
        const { name, value } = e.target;
        setUserRequest((prev) => ({
            ...prev,
            [name]: value,
        }));
        validateInput(e)
    }

    const validateInput = (e) => {
        let { name, value } = e.target;
        setError((prev) => {
            const stateObj = { ...prev, [name]: '' };

            switch (name) {
                case 'phoneNumber':
                    if (!isPhoneNumber(value)) {
                        stateObj[name] = 'Vui lòng đúng định dạng số điện thoại.';
                    }
                    break;
                default:
                    break;
            }

            return stateObj;
        });
    };

    //Refresh form
    useEffect(() => {
        if (user) {
            setUserRequest({
                phoneNumber: user.phoneNumber || ""
            });
        }
    }, [user, refreshForm]);


    //update contact info of user
    async function handleSubmit() {
        try {
            if (error.phoneNumber == "") {
                const data = await updateUser({
                    id: user.id, phoneNumber: userRequest.phoneNumber
                });
                console.log("update user = ", data)
                if (data.code == 200) {
                    setIsRefresh(!isRefresh)
                    handleClose()
                    setUser(data.result)
                }
            }
        } catch (error) {
            console.error("Error updating user info:", error);
        }
    };

    //Open update form


    //Close update form
    const handleClose = () => {
        setRefreshForm(!refreshForm)
        setOpen(false);
    };
    return (
        <>
            {
                user && (
                    <>

                        <React.Fragment>
                            <Dialog
                                open={open}
                                onClose={handleClose}
                                maxWidth="sm"
                                fullWidth
                            >
                                <DialogTitle>Cập nhật thông tin liên hệ</DialogTitle>
                                <DialogContent>
                                    <div className={cn("dialog-field")}>
                                        <TextField
                                            required
                                            margin="dense"
                                            name="email"
                                            type="email"
                                            label="Email"
                                            fullWidth
                                            disabled
                                            value={user?.email}
                                            variant="outlined"
                                            size="small"
                                        />
                                    </div>
                                    <div className={cn("dialog-field")}>
                                        <TextField
                                            autoFocus
                                            required
                                            margin="dense"
                                            name="phoneNumber"
                                            type="tel"
                                            label="Số điện thoại"
                                            fullWidth
                                            onChange={onInputChange}
                                            value={userRequest?.phoneNumber}
                                            variant="outlined"
                                            size="small"
                                            error={error.phoneNumber !== ""}
                                            helperText={error.phoneNumber}
                                        />
                                    </div>
                                </DialogContent>

                                <DialogActions>
                                    <Button onClick={handleClose} color='inherit'>Hủy</Button>
                                    <Button onClick={handleSubmit} color='error' variant='contained'>Cập nhật</Button>
                                </DialogActions>
                            </Dialog>
                        </React.Fragment>

                    </>
                )
            }
        </>
    )
}