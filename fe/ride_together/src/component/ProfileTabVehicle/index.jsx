import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, Grid, Pagination } from "@mui/material";
import { getVehicles } from "../../services/vehicleService";
import Vehicle from "../Vehicle";
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import style from "./ProfileTabVehicle.module.css";
import classNames from "classnames/bind";
import VehicleForm from "../VehicleForm";

const cn = classNames.bind(style);
export default function ProfileTabVehicle({
    user
}) {
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const value = Number(searchParams.get("type") || 0);
    const currentPage = Number(searchParams.get("currentPage") || 1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPage, setTotalPage] = useState(0);
    const [vehicles, setVehicles] = useState([]);
    const [vehicleError, setVehicleError] = useState();
    const [vehicleOpen, setVehicleOpen] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);

    //Pagination
    const handleChangePage = (_, newPage) => {
        navigate(`?type=${value}&currentPage=${newPage}`, { replace: true });
    };
    //handle get vehicles
    useEffect(() => {
        (async () => {
            try {
                if (user) {
                    const data = await getVehicles({ page: currentPage, size: pageSize });
                    if (data.code === 200) {
                        setVehicles(data.result.data);
                        setTotalPage(data.result.totalPage)
                        setPageSize(data.result.pageSize)
                    }
                }
            } catch (error) {
                console.error("Error fetching reviews:", error);
            }
        })()
    }, [currentPage, user, value, isUpdate])

    return (
        <>
            <Grid container justifyContent={"end"}
                marginBottom={1} alignItems={"center"} spacing={2}
            >
                {
                    vehicleError &&
                    <Alert severity="error">Xe này đã được hoạt động</Alert>
                }
                <AddCircleOutlineIcon
                    titleAccess="Thêm xe"
                    onClick={() => setVehicleOpen(true)}
                    style={{ "cursor": "pointer" }} />
            </Grid>
            <Grid container>
                {
                    vehicles.map(
                        (vehicle, index) => (
                            <Grid container size={12}
                                key={vehicle.id}
                                className={cn("car-item")}
                                paddingBlock={0.5}
                                alignItems={"center"}
                                justifyContent={"space-between"}
                            >
                                <Vehicle
                                    vehicle={vehicle}
                                    isUpdate={isUpdate}
                                    setIsUpdate={setIsUpdate}
                                    isEdit={true}
                                    setError={setVehicleError}
                                />
                            </Grid>
                        )
                    )
                }
            </Grid>
            {/* <!-- pagination --> */}
            {
                vehicles.length != 0 &&
                <Pagination
                    count={totalPage}
                    size="large"
                    page={currentPage}
                    shape="rounded"
                    color="primary"
                    onChange={handleChangePage}
                    className={cn("pagination")}
                />
            }
            <VehicleForm
                isUpdate={isUpdate}
                setIsUpdate={setIsUpdate}
                open={vehicleOpen}
                setOpen={setVehicleOpen}
            />
        </>
    )
}