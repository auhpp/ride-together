import classNames from "classnames/bind";
import style from "./Vehicle.module.css";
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
            <div className={cn("vehicle-container")}>
                <div className={cn("vehicle-info")}>
                    <div className={cn("icon")}>
                        {vehicle?.type === "CAR" ? (
                            <DirectionsCarIcon fontSize="large" />
                        ) : (
                            <TwoWheelerIcon fontSize="large" />
                        )}
                    </div>
                    <div className={cn("vehicle-details")}>
                        <div><strong>{vehicle?.brand} {vehicle?.model}</strong> ({vehicle?.manufactureYear})</div>
                        <div>{vehicle?.color}, {vehicle?.seat} chỗ</div>
                    </div>
                </div>

                {isEdit && (
                    <div className={cn("vehicle-actions")}>
                        <BorderColorIcon
                            onClick={() => setVehicleOpen(true)}
                            titleAccess="Chỉnh sửa"
                        />
                        <DeleteIcon
                            onClick={() => setShowModalDelete(true)}
                            titleAccess="Xóa phương tiện"
                        />
                    </div>
                )}
            </div>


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