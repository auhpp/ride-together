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
    Pagination,
    Typography,
    FormControl,
    InputLabel
} from "@mui/material";
import { isEmail, isPhoneNumber } from "../../../utils/validate";
// import { searchCustomer } from "../../../services/customerService";
import { routes } from "../../../config/routes";
import { getUsers } from '../../../services/userService';
import { UserStatus } from "../../../utils/enums";
import Avatar from '../../../component/Avatar';
import { getRoles } from '../../../services/roleService';

export default function SearchUser() {
    const navigate = useNavigate();
    const location = useLocation();

    const searchParams = new URLSearchParams(location.search);
    const query = searchParams.get("query") ?? "";
    const status = searchParams.get("status") ?? "";
    const role = searchParams.get("role") ?? "";

    const [roles, setRoles] = useState([]);

    const [results, setResults] = useState([]);
    const [totalPage, setTotalPage] = useState(1);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    //Handle get users
    const handleGetUsers = async () => {
        const request = {
            fullName: "",
            phoneNumber: "",
            email: ""
        };

        if (isEmail(query)) request.email = query;
        else if (isPhoneNumber(query)) request.phoneNumber = query;
        else request.fullName = query;

        const data = await getUsers({
            fullName: request.fullName,
            email: request.email,
            phoneNumber: request.phoneNumber,
            roleId: role,
            status: status, page: currentPage, size: pageSize
        })

        if (data.code = 200 && data.result?.data) {
            setResults(data.result.data);
            setTotalPage(data.result.totalPage);
            setCurrentPage(data.result.currentPage);
            setPageSize(data.result.pageSize);
        }
    }

    useEffect(() => {
        handleGetUsers()
    }, [query, status, currentPage, role]);

    const handleChangePagination = (e, page) => {
        setCurrentPage(page);
    };

    const handleGetRoles = async () => {
        try {
            const data = await getRoles();
            if (data.code == 200) {
                setRoles(data.result)
            }
        } catch (error) {

        }
    }

    useEffect(
        () => {
            handleGetRoles()
        }, []
    )

    return (
        <Box sx={{ padding: 2, backgroundColor: 'white', mt: 2, boxShadow: 1 }}>
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} md={6}>
                    <TextField
                        fullWidth
                        label="Nhập từ khóa tìm kiếm..."
                        value={query}
                        onChange={(e) => {
                            navigate(
                                `?${new URLSearchParams({
                                    query: e.target.value,
                                    status: status,
                                    role: role
                                })}`
                            );
                        }}
                    />
                </Grid>
                <Grid item xs={12} md={6}>
                    <Select
                        fullWidth
                        value={status}
                        displayEmpty
                        onChange={(e) => {
                            navigate(
                                `?${new URLSearchParams({
                                    query: query,
                                    status: e.target.value,
                                    role: role
                                })}`
                            );
                        }}
                    >
                        <MenuItem value="">--Trạng thái--</MenuItem>
                        <MenuItem value="ACTIVE">Đang hoạt động</MenuItem>
                        <MenuItem value="INACTIVE">Ngừng hoạt động</MenuItem>
                    </Select>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Select
                        value={role}
                        displayEmpty
                        onChange={(e) => {
                            navigate(
                                `?${new URLSearchParams({
                                    query: query,
                                    status: status,
                                    role: e.target.value
                                })}`
                            );
                        }}
                    >
                        <MenuItem value={""}>--Role--</MenuItem>

                        {
                            roles && roles.map(
                                it => (
                                    <MenuItem value={it.id}>{it.name}</MenuItem>
                                )
                            )
                        }
                    </Select>

                </Grid>
            </Grid>

            <TableContainer component={Paper} sx={{ mt: 2 }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell><b>ID</b></TableCell>
                            <TableCell></TableCell>
                            <TableCell><b>Tên</b></TableCell>
                            <TableCell><b>SĐT</b></TableCell>
                            <TableCell><b>Email</b></TableCell>
                            <TableCell><b>Role</b></TableCell>
                            <TableCell><b>Trạng thái</b></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {results?.map((item) => (
                            <TableRow
                                key={item.id}
                                hover
                                sx={{ cursor: "pointer" }}
                                onClick={() => navigate(routes.userDetail.replace(":id", item.id))}
                            >
                                <TableCell>{item.id}</TableCell>
                                <TableCell><Avatar user={item} /></TableCell>
                                <TableCell>{item.fullName}</TableCell>
                                <TableCell>{item.phoneNumber}</TableCell>
                                <TableCell>{item.email}</TableCell>
                                <TableCell>{item.role.name}</TableCell>
                                <TableCell>
                                    <Chip
                                        variant="outlined"
                                        size="small"
                                        label={UserStatus[item?.status]?.name}
                                        color={UserStatus[item?.status]?.color}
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
