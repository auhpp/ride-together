import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import classNames from "classnames/bind";
import style from "./Vehicle.module.css";
import React, { useState } from 'react';
import { FormControlLabel, Grid, Radio, RadioGroup, Typography } from '@mui/material';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { createVehicle } from '../../services/vehicleService';
import dayjs from 'dayjs';

const cn = classNames.bind(style);

export default function VehicleForm({
    open, setOpen, isUpdate, setIsUpdate, vehicle
}) {
    const [vehicleRequest, setVehicleRequest] = useState({
        id: vehicle?.id || "",
        brand: vehicle?.brand,
        color: vehicle?.color,
        manufactureYear: vehicle?.manufactureYear,
        seat: vehicle?.seat,
        type: vehicle?.type,
        model: vehicle?.model
    })
    const [error, setError] = useState({
        brand: "",
        color: "",
        manufactureYear: "",
        seat: "",
        type: "",
        model: ""
    })

    //Refresh create vehicle form
    const refreshForm = () => {
        setVehicleRequest({
            brand: "",
            color: "",
            manufactureYear: "",
            seat: "",
            type: "",
            model: ""
        })
    }

    //Set value for vehicle request
    const onInputChange = (e) => {
        const { name, value } = e.target;
        setVehicleRequest((prev) => ({
            ...prev,
            [name]: value,
        }));
        validateInput(e);
    };

    const validateInput = (e) => {
        let { name, value } = e.target;
        setError((prev) => {
            const stateObj = { ...prev, [name]: '' };

            switch (name) {
                case 'brand':
                    if (!value) {
                        stateObj[name] = 'Vui lòng nhập tên hãng xe';
                    }
                    break;

                case 'color':
                    if (!value) {
                        stateObj[name] = 'Vui lòng nhập màu xe';
                    }
                    break;
                case 'seat':
                    if (!value) {
                        stateObj[name] = 'Vui lòng nhập số chỗ ngồi';
                    }
                    break;
                case 'type':
                    if (!value) {
                        stateObj[name] = 'Vui lòng chọn loại xe';
                    }
                    break;
                case 'model':
                    if (!value) {
                        stateObj[name] = 'Vui lòng nhập loại xe';
                    }
                    break;
                default:
                    break;
            }

            return stateObj;
        });
    };

    //open vehicle form
    const handleClickOpen = () => {
        setOpen(true);
    };

    //open vehicle form
    const handleClose = () => {
        setOpen(false);
    };

    //create vehicle
    async function handleSubmit() {
        try {
            var valid = true;
            var keys = Object.keys(error);
            keys.forEach(
                (it) => {
                    if (error[it] != "" || vehicleRequest[it] == "") {
                        valid = false;
                        return;
                    }
                }
            )
            if (valid) {
                const data = await createVehicle({
                    id: vehicleRequest.id, brand: vehicleRequest.brand, color: vehicleRequest.color,
                    manufactureYear: vehicleRequest.manufactureYear, seat: vehicleRequest.seat,
                    type: vehicleRequest.type, model: vehicleRequest.model
                });
                console.log("create vehicle = ", data)
                if (data.code == 201) {
                    setIsUpdate(!isUpdate)
                    handleClose()
                    if (vehicleRequest.id == "")
                        refreshForm()
                }
            }
        } catch (error) {
            console.error("Error creating vehicle:", error);
        }
    };
    return (
        <>
            <React.Fragment>
                <Dialog
                    open={open}
                    onClose={handleClose}
                    maxWidth="sm"
                    fullWidth
                >
                    <DialogTitle>Thêm xe</DialogTitle>
                    <DialogContent>
                        <Grid container size={12} marginBottom={1} alignItems={"center"}>
                            <TextField

                                required
                                margin="dense"
                                id="name"
                                name="brand"
                                type="text"
                                label="Hãng xe"
                                fullWidth
                                variant="outlined"
                                error={error.brand != ""}
                                helperText={error.brand}
                                onChange={onInputChange}
                                value={vehicleRequest.brand}
                            />
                        </Grid>
                        <Grid container>
                            <Grid container size={6} marginBottom={1} alignItems={"center"}>
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <DemoContainer components={['DatePicker']}>
                                        <DatePicker label="Năm sản xuất" views={['year']}
                                            name='manufactureYear'
                                            value={vehicleRequest.manufactureYear ?
                                                dayjs(`${vehicleRequest.manufactureYear}`, 'YYYY') : null}

                                            onChange={(value) => {
                                                setVehicleRequest((prev) => ({
                                                    ...prev,
                                                    ["manufactureYear"]: value.get('year'),
                                                }))
                                                if (!value) {
                                                    error["manufactureYear"] = 'Vui lòng chọn năm sản xuất';
                                                }
                                                else {
                                                    error["manufactureYear"] = ""
                                                }
                                            }
                                            }
                                            slotProps={{
                                                textField: {
                                                    helperText: error.manufactureYear,
                                                    error: Boolean(error.manufactureYear)
                                                },
                                            }}
                                        />
                                    </DemoContainer>
                                </LocalizationProvider>
                            </Grid>
                            <Grid container size={6} marginBottom={1} alignItems={"center"}>
                                <TextField

                                    required
                                    margin="dense"
                                    id="name"
                                    name="model"
                                    type="tel"
                                    label="Loại xe"
                                    fullWidth
                                    variant="outlined"
                                    error={error.model != ""}
                                    helperText={error.model}
                                    onChange={onInputChange}
                                    value={vehicleRequest.model}
                                />
                            </Grid>

                        </Grid>
                        <Grid container size={6} marginBottom={1} alignItems={"center"}>
                            <TextField

                                required
                                margin="dense"
                                id="name"
                                name="color"
                                type="tel"
                                label="Màu xe"
                                fullWidth
                                variant="outlined"
                                error={error.color != ""}
                                helperText={error.color}
                                value={vehicleRequest.color}
                                onChange={onInputChange}

                            />
                        </Grid>
                        <Grid container size={6} marginBottom={1} alignItems={"center"}>
                            <TextField

                                required
                                margin="dense"
                                id="name"
                                name="seat"
                                type="tel"
                                label="Số chỗ ngồi"
                                fullWidth
                                variant="outlined"
                                error={error.seat != ""}
                                helperText={error.seat}
                                value={vehicleRequest.seat}
                                onChange={onInputChange}

                            />
                        </Grid>
                        <Grid container size={12} marginBottom={1} alignItems={"center"}>
                            <Typography>Loại xe</Typography>
                            <Grid size={12}>
                                <RadioGroup
                                    aria-labelledby="demo-radio-buttons-group-label"
                                    name="type"
                                    onChange={onInputChange}
                                    value={vehicleRequest?.type}
                                >
                                    <FormControlLabel value="MOTORBIKE" control={<Radio />} label="Xe máy" />
                                    <FormControlLabel value="CAR" control={<Radio />} label="Ô tô" />
                                </RadioGroup>
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleClose} color='inherit'>Hủy</Button>
                        <Button
                            onClick={handleSubmit}
                            color='error' variant='contained' >{
                                vehicle?.id ? "Cập nhật xe" : "Thêm xe"
                            }</Button>
                    </DialogActions>
                </Dialog>
            </React.Fragment>
        </>
    )
}