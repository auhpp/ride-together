import { useLocation, useNavigate } from "react-router-dom";
import style from "./BookingCustomer.module.css";
import classNames from "classnames/bind";
import { useEffect, useState } from "react";
import { Button, Grid, Pagination, Typography } from "@mui/material";
import { createBooking, findBooking } from "../../services/bookingService";
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import CustomerItem from "../../component/CustomerItem";
const cn = classNames.bind(style);

export default function BookingCustomer({ updateBooking, setUpdateBooking, ridePost }) {
    const location = useLocation();
    const [bookings, setBookings] = useState([])
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search)
    const currentPage = Number(searchParams.get("currentPage") || 1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPage, setTotalPage] = useState(0);

    //Pagination
    const handleChangePage = (_, newPage) => {
        navigate(`currentPage=${newPage}`, { replace: true });
    };

    //Get bookings
    useEffect(() => {
        (async () => {
            try {
                const data = await findBooking({
                    ridePostId: ridePost.id,
                    page: currentPage,
                    size: pageSize
                });
                console.log("User info:", data);
                if (data.code === 200) {
                    setBookings(data.result.data)
                    setUpdateBooking(true)
                    setTotalPage(data.result.totalPage)
                    setPageSize(data.result.pageSize)
                }
            } catch (error) {
                console.error("Error fetching user info:", error);
            }
        })();
    }, [updateBooking, currentPage]);

    //Handle confirm booking of customer
    async function handleConfirmCustomer(booking, status) {
        try {
            if (ridePost) {
                const data = await createBooking({
                    bookingId: booking.id,
                    seat: booking.seat,
                    status: status
                });
                if (data.code == 201) {
                    setUpdateBooking(!updateBooking)
                }
            }
        }
        catch (error) {
            console.error("Error deleting ride post:", error);
        }
    }
    return (
        <>
            {
                bookings.length != 0 && (
                    <Grid size={12} marginBottom={1} marginTop={2}>
                        <Grid container alignItems={"center"} spacing={1} marginBottom={1}>
                            <PeopleAltIcon />
                            <Typography fontWeight={"bold"} >Khách hàng</Typography>
                        </Grid>
                        <div className={cn("note")}>
                            {
                                bookings.map(
                                    booking => (
                                        <Grid key={booking.id}
                                            size={12}
                                            container
                                            justifyContent={"space-between"}
                                            alignItems={"center"}
                                        >
                                            <CustomerItem
                                                customer={booking.user}
                                            />
                                            {
                                                booking.status == "WAIT" &&
                                                <Grid container
                                                    spacing={1}>
                                                    <Grid>
                                                        <Button
                                                            variant="outlined"
                                                            color="error"
                                                            onClick={() => {
                                                                handleConfirmCustomer(
                                                                    booking,
                                                                    "CANCEL"
                                                                )
                                                            }}
                                                        >Hủy</Button>
                                                    </Grid>
                                                    <Grid>
                                                        <Button
                                                            variant="outlined"
                                                            color="success"
                                                            onClick={() => {
                                                                handleConfirmCustomer(
                                                                    booking,
                                                                    "CONFIRM"
                                                                )
                                                            }}
                                                        >Xác nhận</Button>
                                                    </Grid>

                                                </Grid>
                                            }
                                        </Grid>
                                    )
                                )
                            }
                            <Pagination
                                count={totalPage}
                                size="large"
                                page={currentPage}
                                shape="rounded"
                                color="primary"
                                onChange={handleChangePage}
                                className="pagination"
                            />
                        </div>
                    </Grid>
                )
            }
        </>
    )
}