import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Pagination } from "@mui/material";
import { getRouteScriptions } from "../../services/routeSubscriptionService";
import RouteSubscriptionItem from "../RouteSubscriptionItem";

export default function ProfileTabRouteSubscription() {
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const value = Number(searchParams.get("type") || 0);
    const currentPage = Number(searchParams.get("currentPage") || 1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPage, setTotalPage] = useState(0);
    const [routeSubscriptions, setRouteSubscriptions] = useState([]);
    const [isUpdate, setIsUpdate] = useState(false)
    //Pagination
    const handleChangePage = (_, newPage) => {
        navigate(`?type=${value}&currentPage=${newPage}`, { replace: true });
    };

    //handle get route subscriptions
    useEffect(() => {
        (async () => {
            try {
                const data = await getRouteScriptions({
                    page: currentPage,
                    size: pageSize,
                });
                if (data.code === 200) {
                    setRouteSubscriptions(data.result.data);
                    setTotalPage(data.result.totalPage)
                    setPageSize(data.result.pageSize)
                }

            } catch (error) {
                console.error("Error fetching reviews:", error);
            }
        })()
    }, [currentPage, value, isUpdate])


    return (
        <>
            {
                routeSubscriptions.map(
                    it => (
                        <RouteSubscriptionItem
                            routeSubscription={it}
                            isNavigate={true}
                            isUpdate={isUpdate}
                            setIsUpdate={setIsUpdate}
                        />
                    )
                )
            }
            {
                routeSubscriptions.length != 0 &&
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