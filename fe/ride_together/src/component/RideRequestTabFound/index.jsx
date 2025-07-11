import { Pagination } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import RidePostItem from "../../component/RidePostItem";
import { findBooking } from "../../services/bookingService";
import { routes } from "../../config/routes";
import { AuthContext } from "../../context/AuthContext";
import { getRideRequests } from "../../services/rideRequestService";
import RideRequestItem from "../RideRequestItem"
export default function RideRequestTabFound() {
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search)
    const value = searchParams.get("type") ? parseInt(searchParams.get("type")) : 0;
    var currentPage = searchParams.get("currentPage") ? parseInt(searchParams.get("currentPage")) : 1;
    const [pageSize, setPageSize] = useState(10);
    const [totalPage, setTotalPage] = useState(0);
    var [rideRequests, setRideRequests] = useState([]);
    const { user } = useContext(AuthContext)

    //Pagination
    const handleChangePage = (_, newPage) => {
        navigate(`?type=${value}&currentPage=${newPage}`, { replace: true });
    };

    //Receive ride requests with FOUND status
    useEffect(() => {
        (async () => {
            try {
                if (user) {
                    const data = await getRideRequests({
                        status: "FOUND",
                        userId: user.id,
                        page: currentPage, size: pageSize
                    });
                    if (data.result?.data) {
                        setRideRequests(data.result?.data)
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
                rideRequests.map(
                    it => (
                        <RideRequestItem
                            rideRequest={it}
                            isNavigate={true}
                        />
                    )
                )
            }
            {
                rideRequests.length != 0 &&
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