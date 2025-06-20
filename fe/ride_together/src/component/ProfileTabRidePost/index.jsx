import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Pagination } from "@mui/material";
import { findRidePost } from "../../services/ridePostService";
import RidePostItem from "../RidePostItem";

export default function ProfileTabRidePost({
    userId
}) {
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const value = Number(searchParams.get("type") || 0);
    const currentPage = Number(searchParams.get("currentPage") || 1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPage, setTotalPage] = useState(0);
    const [ridePosts, setRidePosts] = useState([]);
    //Pagination
    const handleChangePage = (_, newPage) => {
        navigate(`?type=${value}&currentPage=${newPage}`, { replace: true });
    };

    //handle get ride posts
    useEffect(() => {
        (async () => {
            try {
                if (userId) {
                    const data = await findRidePost({
                        page: currentPage,
                        size: pageSize,
                        userId: userId
                    });
                    console.log("data ride post ", data)
                    if (data.code === 200) {
                        setRidePosts(data.result.data);
                        setTotalPage(data.result.totalPage)
                        setPageSize(data.result.pageSize)
                    }
                }
            } catch (error) {
                console.error("Error fetching reviews:", error);
            }
        })()
    }, [currentPage, userId, value])

    return (
        <>
            {
                ridePosts.map(
                    it => (
                        <RidePostItem
                            ridePost={it}
                            isNavigate={true}
                        />
                    )
                )
            }
            {
                ridePosts.length != 0 &&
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