import { useLocation, useNavigate } from "react-router-dom";
import style from "./BookingCustomer.module.css";
import classNames from "classnames/bind";
import { useContext, useEffect, useState } from "react";
import { Button, Grid, Pagination, Typography } from "@mui/material";
import { createBooking, findBooking } from "../../services/bookingService";
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import CustomerItem from "../../component/CustomerItem";
import { routes } from "../../config/routes";
import { createConversation } from "../../services/conversationService";
import { AuthContext } from "../../context/AuthContext";
import useStompClient from "../../hooks/useStompClient";
const cn = classNames.bind(style);

export default function BookingCustomer({ updateBooking, setUpdateBooking, ridePost }) {
    const location = useLocation();
    const [bookings, setBookings] = useState([])
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search)
    const currentPage = Number(searchParams.get("currentPage") || 1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPage, setTotalPage] = useState(1);
    const { user, token } = useContext(AuthContext)
    const { client, connected } = useStompClient(token);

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
                    statuses: ["WAIT", "CONFIRM", "COMPLETE"],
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


    //Handle subscribe user online channel
    useEffect(() => {
        if (client && connected) {
            const sub = client.subscribe(`/topic/booking/${user.email}`, (booking) => {
                const bookinRecev = JSON.parse(booking.body);
                setUpdateBooking(new Date())
            });

        }
    }, [connected]);

    //Handle create a conversation
    async function handleCreateConversation() {
        try {
            var userConversations = bookings.map(
                it => {
                    return {
                        role: "MEMBER",
                        userId: it.user.id
                    }
                }
            )
            userConversations.push({
                role: "ADMIN", userId: user?.id
            })
            const data = await createConversation({
                type: "PUBLIC",
                userConversations: userConversations
            });
            if (data.code == 201) {
                navigate(routes.chat + "?conversation=" + data.result.id,
                    { state: { userEmails: bookings.map(a => a.user) } })
            }

        }
        catch (error) {
            console.error("Error creating booking:", error);
        }
    }
    return (
        <>
            {
                bookings.length != 0 && (
                    <Grid size={12} marginBottom={1} marginTop={2}>
                        <Grid container alignItems={"center"} spacing={1} marginBottom={1}>
                            <PeopleAltIcon />
                            <Typography fontWeight={"bold"} >Hành khách</Typography>
                            {
                                ridePost?.status == "IN_PROGRESS" && updateBooking && user.role.name !== "ADMIN" &&
                                <Button
                                    onClick={() => {
                                        handleCreateConversation()
                                    }}
                                >Tạo nhóm chat</Button>
                            }
                        </Grid>
                        <div className={cn("note")}>
                            {
                                bookings.map(
                                    (booking, index) => (
                                        <Grid
                                            className={cn("customer-item", {
                                                last: index === bookings.length - 1
                                            })}
                                            key={booking.id}
                                            size={12}
                                            container
                                            justifyContent={"space-between"}
                                            alignItems={"center"}
                                        >
                                            <CustomerItem
                                                booking={booking}
                                                ridePost={ridePost}
                                                customer={booking.user}
                                            />
                                            {
                                                updateBooking && user.role.name !== "ADMIN" &&
                                                <Grid container
                                                    spacing={1}>
                                                    {
                                                        ridePost.status == "OPEN" &&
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
                                                    }
                                                    {booking.status == "WAIT" &&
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
                                                    }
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