import { useEffect, useState } from "react";
import { getReviews } from "../../services/reviewService";
import { useLocation, useNavigate } from "react-router-dom";
import ReviewItem from "../ReviewItem";
import { Pagination } from "@mui/material";

export default function ProfileTabReview({
    userId
}) {
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const value = Number(searchParams.get("type") || 0);
    const currentPage = Number(searchParams.get("currentPage") || 1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPage, setTotalPage] = useState(0);
    const [reviews, setReviews] = useState([]);

    //Pagination
    const handleChangePage = (_, newPage) => {
        navigate(`?type=${value}&currentPage=${newPage}`, { replace: true });
    };

    //handle get reviews
    useEffect(() => {
        (async () => {
            if (userId) {
                try {
                    const data = await getReviews({
                        page: currentPage,
                        size: pageSize,
                        userId: userId
                    });
                    if (data.result?.data) {
                        setReviews(data.result.data);
                        setTotalPage(data.result.totalPage)
                        setPageSize(data.result.pageSize)
                    }
                } catch (error) {
                    console.error("Error fetching ride posts:", error);
                }
            }
        })()
    }, [currentPage, userId, value])

    return (
        <>
            {
                reviews.map(
                    it => (
                        < ReviewItem
                            review={it}
                            key={it.id}
                        />
                    )
                )
            }
            {
                reviews.length != 0 &&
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