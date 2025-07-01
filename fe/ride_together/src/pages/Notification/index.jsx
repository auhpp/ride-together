import { useContext, useEffect, useRef, useState } from "react";
import style from "./Notification.module.css";
import classNames from "classnames/bind";
import { useLocation, useNavigate } from "react-router-dom";
import { getNotifications, seenNotification } from "../../services/notificationService";
import NotificationItem from "../../component/NotificationItem";
import { Container, Grid, Pagination, Typography } from "@mui/material";
import { AuthContext } from "../../context/AuthContext";
import NotificationsOffIcon from '@mui/icons-material/NotificationsOff';
import useStompClient from "../../hooks/useStompClient";
const cn = classNames.bind(style);

export default function Notification() {
    const [notifications, setNotifications] = useState([])
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const currentPage = Number(searchParams.get("currentPage") || 1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPage, setTotalPage] = useState(0);
    const { token, user } = useContext(AuthContext);
    const { client, connected } = useStompClient(token);

    //Get notifications
    useEffect(() => {
        (async () => {
            const data = await getNotifications({
                page: currentPage,
                size: pageSize
            });
            if (data.result?.data) {
                setNotifications(data.result.data);
                setTotalPage(data.result.totalPage)
                setPageSize(data.result.pageSize)
            }
        })();
    }, [currentPage]
    )

    //subrice to receive messages in real-time
    useEffect(() => {
        if (
            client &&
            connected && user
        ) {
            const subscription = client.subscribe(
                `/topic/notification/${user.email}`,
                (message) => {
                    const newNotification = JSON.parse(message.body);
                    setNotifications(prev => [newNotification, ...prev]);
                    console.log("new message: ", newNotification);
                }
            );
        }
    }, [connected]);

    //Pagination
    const handleChangePage = (_, newPage) => {
        navigate(`?currentPage=${newPage}`, { replace: true });
    };

    return (
        <>
            <Container maxWidth="sm" className={cn("inner-content")}>
                <Typography fontWeight={"bold"} fontSize={"22px"}
                    paddingBlock={1}
                >Thông báo</Typography>
                {
                    notifications.map(
                        it => (
                            <NotificationItem notification={it}
                                setNotifications={setNotifications}
                            />
                        )
                    )
                }
                {
                    notifications.length == 0 && (
                        <Grid className={cn("noti-empty")}>
                            <NotificationsOffIcon className={cn("icon-noti")} />
                            <Typography className={cn("content")}>Chưa có thông báo</Typography>
                        </Grid>
                    )
                }
                {
                    notifications.length != 0 &&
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
            </Container>
        </>
    )
}