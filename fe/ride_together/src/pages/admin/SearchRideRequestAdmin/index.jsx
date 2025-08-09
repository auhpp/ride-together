import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from "react";
import {
    Box,
    Grid,
    TextField,
    Select,
    MenuItem,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Pagination
} from "@mui/material";
import { isEmail, isPhoneNumber } from "../../../utils/validate";
import { routes } from "../../../config/routes";
import { RIDE_REQUEST_STATUS } from "../../../utils/enums";
import LocationInput from '../../../component/LocationInput';
import DateInput from '../../../component/DateInput';
import { formatDate } from '../../../utils/formatDate';
import style from "./SearchRideRequestAdmin.module.css"
import classNames from 'classnames/bind';
import { getRideRequests } from '../../../services/rideRequestService';
const cn = classNames.bind(style)

export default function SearchRideRequestAdmin() {
    const navigate = useNavigate();
    const location = useLocation();

    const searchParams = new URLSearchParams(location.search);
    const [startLocation, setStartLocation] = useState({
        name: searchParams.get('startName') ?? "",
        longitude: searchParams.get('startLon') ?? "",
        latitude: searchParams.get('startLat') ?? ""
    });
    const [endLocation, setEndLocation] = useState({
        name: searchParams.get('endName') ?? "",
        longitude: searchParams.get('endLon') ?? "",
        latitude: searchParams.get('endLat') ?? ""
    });
    const [query, setQuery] = useState(searchParams.get("userQuery") ?? "");

    const [departureDate, setDepartureDate] = useState(searchParams.get('departureDate') ?? "")
    const [status, setStatus] = useState(searchParams.get("status") ?? "");


    const [results, setResults] = useState([]);
    const [totalPage, setTotalPage] = useState(1);
    const [currentPage, setCurrentPage] = useState(searchParams.get('page') ?? "");
    const [pageSize, setPageSize] = useState(10);
    useEffect(
        () => {
            navigate(
                `?${new URLSearchParams({
                    startName: startLocation.name,
                    startLon: startLocation.longitude,
                    startLat: startLocation.latitude,
                    endName: endLocation.name,
                    endLon: endLocation.longitude,
                    endLat: endLocation.latitude,
                    departureDate: departureDate,
                    status: status,
                    page: currentPage,
                    userQuery: query
                })}`
            )
        }, [startLocation, endLocation, departureDate, status, currentPage, query]
    )

    //Handle get ride requests
    const handleGetRideRequests = async () => {
        const request = {
            fullName: "",
            phoneNumber: "",
            email: ""
        };
        if (isEmail(query)) request.email = query;
        else if (isPhoneNumber(query)) request.phoneNumber = query;
        else request.fullName = query;

        const data = await getRideRequests({
            departureDate: departureDate,
            endLocationLatitude: endLocation.latitude,
            endLocationLongitude: endLocation.longitude,
            startLocationLatitude: startLocation.latitude,
            startLocationLongitude: startLocation.longitude,
            status: status,
            page: currentPage,
            size: pageSize,
            userEmail: request.email,
            userPhoneNumber: request.phoneNumber,
            fullName: request.fullName
        })

        if (data.code = 200 && data.result?.data) {
            setResults(data.result.data);
            setTotalPage(data.result.totalPage);
            setCurrentPage(data.result.currentPage);
            setPageSize(data.result.pageSize);
        }
    }

    useEffect(() => {
        handleGetRideRequests()
    }, [departureDate, startLocation, endLocation, currentPage, status, query]);

    const handleChangePagination = (e, page) => {
        setCurrentPage(page);
    };

    return (
        <Box sx={{ padding: 2, backgroundColor: 'white', mt: 2, boxShadow: 1 }}>
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid container size={12} >
                    <Grid size={6} marginBottom={1}>
                        <LocationInput
                            label={"Điểm đón"}
                            location={startLocation}
                            setLocation={setStartLocation}
                        />
                    </Grid>
                    <Grid size={6} marginBottom={1}>
                        <LocationInput
                            location={endLocation}
                            setLocation={setEndLocation}
                            label={"Điểm đến"}
                        />
                    </Grid>
                </Grid>
                <Grid container size={12} alignItems={"center"}>
                    <Grid size={3}>
                        <DateInput
                            label={"Ngày khởi hành"}
                            date={departureDate}
                            setDate={setDepartureDate}
                            isValidate={false}
                        />
                    </Grid>
                    <Grid size={3}
                        sx={{ paddingTop: "8px" }}
                    >
                        <Select
                            fullWidth
                            value={status}
                            displayEmpty
                            onChange={(e) => {
                                setStatus(e.target.value)
                            }}
                        >
                            <MenuItem value="">--Trạng thái--</MenuItem>
                            {
                                Object.keys(RIDE_REQUEST_STATUS).map(
                                    it => (
                                        <MenuItem value={it}>{RIDE_REQUEST_STATUS[it].name}</MenuItem>
                                    )
                                )
                            }
                        </Select>
                    </Grid>
                    <Grid size={3} sx={{ paddingTop: "8px" }}>
                        <TextField
                            fullWidth
                            label="Tên người đăng"
                            value={query}
                            onChange={(e) => {
                                setQuery(e.target.value)
                            }}
                        />
                    </Grid>
                </Grid>
            </Grid>

            <TableContainer component={Paper} sx={{ mt: 2 }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell><b>ID</b></TableCell>
                            <TableCell><b>Điểm đi</b></TableCell>
                            <TableCell><b>Điểm đến</b></TableCell>
                            <TableCell><b>Giờ khởi hành</b></TableCell>
                            <TableCell><b>Ngày khởi hành</b></TableCell>
                            <TableCell><b>Số ghế</b></TableCell>
                            <TableCell><b>Người đăng</b></TableCell>
                            <TableCell><b>Trạng thái</b></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {results?.map((item) => (
                            <TableRow
                                key={item.id}
                                hover
                                sx={{ cursor: "pointer" }}
                                onClick={() => navigate(routes.rideRequestDetailAdmin.replace(":id", item.id))}
                            >
                                <TableCell>{item.id}</TableCell>
                                <TableCell className={cn('name')}>{item.startLocation.name}</TableCell>
                                <TableCell className={cn('name')}>{item.endLocation.name}</TableCell>
                                <TableCell>{item.departureTime}</TableCell>
                                <TableCell>{formatDate(item.departureDate)}</TableCell>
                                <TableCell>{item.seat}</TableCell>
                                <TableCell>{item.user.fullName}</TableCell>
                                <TableCell>
                                    <Chip
                                        variant="outlined"
                                        size="small"
                                        label={RIDE_REQUEST_STATUS[item?.status]?.name}
                                        color={RIDE_REQUEST_STATUS[item?.status]?.color}
                                        sx={{ fontSize: '13px' }}
                                    />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <Pagination
                    count={totalPage}
                    size="large"
                    page={currentPage}
                    shape="rounded"
                    color="primary"
                    onChange={handleChangePagination}
                />
            </Box>
        </Box>
    );
}
