import { useEffect, useState } from "react";
import { getReviews } from "../../services/reviewService";
import { useLocation, useNavigate } from "react-router-dom";
import ReviewItem from "../ReviewItem";
import { Grid, Pagination, Typography } from "@mui/material";
import RateReviewIcon from '@mui/icons-material/RateReview';
import style from "./ProfileTabReview.module.css";
import classNames from "classnames/bind";

const cn = classNames.bind(style)

export default function ProfileTabReview({
    userId, ridePostId, size
}) {
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const value = Number(searchParams.get("type") || 0);
    const currentPage = Number(searchParams.get("currentPageReview") || 1);
    const [pageSize, setPageSize] = useState(size ?? 10);
    const [totalPage, setTotalPage] = useState(0);
    const [reviews, setReviews] = useState([]);

    //Pagination
    const handleChangePage = (_, newPage) => {
        navigate(`?type=${value}&currentPageReview=${newPage}`, { replace: true });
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
            if (ridePostId) {
                try {
                    const data = await getReviews({
                        page: currentPage,
                        size: pageSize,
                        ridePostId: ridePostId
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
    }, [currentPage, userId, value, ridePostId])

    return (
        <>
            {
                reviews.length === 0 && (
                    <Grid className={cn("noti-empty")}>
                        <RateReviewIcon className={cn("icon-noti")} />
                        <Typography className={cn("content")}>Chưa có đánh giá</Typography>
                    </Grid>
                )
            }
            {
                reviews.map(
                    (it, index) => (
                        <>
                            < ReviewItem
                                review={it}
                                key={it.id}
                            />
                            {
                                index != (reviews.length - 1) &&
                                <div className={cn("hr-item")}></div>
                            }
                        </>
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