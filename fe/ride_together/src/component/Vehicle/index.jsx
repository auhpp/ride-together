import classNames from "classnames/bind";
import style from "./Vehicle.module.css";
import { Grid } from "@mui/material";
import TwoWheelerIcon from '@mui/icons-material/TwoWheeler';
import BorderColorIcon from '@mui/icons-material/BorderColor';
import VehicleForm from "../VehicleForm";
import React, { useState } from "react";
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import DeleteIcon from '@mui/icons-material/Delete';
import ModalWarningDelete from "../ModalWarningDelete";
import { deleteVehicle } from "../../services/vehicleService";
const cn = classNames.bind(style);

export default function Vehicle({
    vehicle, isUpdate, setIsUpdate, isEdit, error, setError
}) {
    const [vehicleOpen, setVehicleOpen] = React.useState(false);
    const [showModalDelete, setShowModalDelete] = useState(false);

    //Delete vehicle
    async function handleDelete() {
        try {
            setShowModalDelete(false)
            const data = await deleteVehicle({
                id: vehicle.id
            });
            if (data.code == 200) {
                setIsUpdate(!isUpdate)
            }
            else {
                setError(true)
            }

        } catch (error) {
            setError(true)
            console.error("Error deleting vehicle:", error);
        }
    };

    return (
        <>
            <Grid container size={9}>
                <Grid
                    container
                    justifyContent={"center"}
                    size={2}
                    alignItems={"center"}
                    className={cn("icon")}
                >
                    {
                        vehicle?.type == "CAR" ? <DirectionsCarIcon /> :
                            <TwoWheelerIcon />
                    }
                </Grid>
                <Grid size={9}>
                    <div>{vehicle?.brand + " " + vehicle?.model}  ({vehicle?.manufactureYear})</div>
                    <div>{vehicle?.color}, {vehicle?.seat} chỗ</div>
                </Grid>
            </Grid>
            {
                isEdit && (
                    <Grid container alignItems={"center"} spacing={2}>
                        <BorderColorIcon onClick={() => setVehicleOpen(true)} style={{ "cursor": "pointer" }} />
                        <DeleteIcon onClick={() => setShowModalDelete(true)} />
                    </Grid>
                )
            }
            <VehicleForm
                open={vehicleOpen}
                setOpen={setVehicleOpen}
                vehicle={vehicle}
                isUpdate={isUpdate}
                setIsUpdate={setIsUpdate}
            />
            <ModalWarningDelete
                onCLickAgree={() => { handleDelete() }}
                show={showModalDelete}
                setShow={setShowModalDelete}
            />
        </>
    )
}