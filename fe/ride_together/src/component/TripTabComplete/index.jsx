import { Pagination } from "@mui/material";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import RidePostItem from "../../component/RidePostItem";
import { findBooking } from "../../services/bookingService";
import { routes } from "../../config/routes";

export default function TripTabComplete({
    user
}) {
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search)
    const value = searchParams.get("type") ? parseInt(searchParams.get("type")) : 0;
    var currentPage = searchParams.get("currentPage") ? parseInt(searchParams.get("currentPage")) : 1;
    const [pageSize, setPageSize] = useState(10);
    const [totalPage, setTotalPage] = useState(0);
    var [bookings, setBookings] = useState([]);

    //Pagination
    const handleChangePage = (_, newPage) => {
        navigate(`?type=${value}&currentPage=${newPage}`, { replace: true });
    };

    //Receive booking with status COMPLETED
    useEffect(() => {
        (async () => {
            try {
                if (user) {
                    const data = await findBooking({
                        statuses: ["COMPLETE"],
                        customerId: user.id,
                        page: currentPage, size: pageSize
                    });
                    console.log("data ride post ", data)
                    if (data.result?.data) {
                        setBookings(data.result?.data)
                        setTotalPage(data.result.totalPage)
                        setPageSize(data.result.pageSize)
                    }
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        })()
    }, [currentPage, user, value])

    return (
        <>
            {
                bookings.map(
                    it => (
                        <RidePostItem
                            ridePost={it.ridePost}
                            isNavigate={true}
                            booking={it}
                            onNavigate={() => {
                                navigate(routes.bookingDetail.replace(":id", it.id))
                            }}
                        />
                    )
                )
            }
            {
                bookings.length != 0 &&
                <Pagination
                    count={totalPage}
                    size="large"
                    page={currentPage}
                    shape="rounded"
                    color="primary"
                    onChange={handleChangePage}
                    className="pagination"
                />
            }
        </>
    )
}