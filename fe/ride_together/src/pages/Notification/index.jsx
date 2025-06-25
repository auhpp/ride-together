import { useContext, useEffect, useRef, useState } from "react";
import style from "./Notification.module.css";
import classNames from "classnames/bind";
import { useLocation, useNavigate } from "react-router-dom";
import { getNotifications } from "../../services/notificationService";
import NotificationItem from "../../component/NotificationItem";
import { Container, Grid, Pagination, Typography } from "@mui/material";
import { AuthContext } from "../../context/AuthContext";
import { Client } from "@stomp/stompjs";
import NotificationsOffIcon from '@mui/icons-material/NotificationsOff';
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
    const clientRef = useRef(null);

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
    }, []
    )
    //Connect to websocket backend
    useEffect(() => {
        const client = new Client({
            brokerURL: 'ws://localhost:8080/ws',
            connectHeaders: {
                Authorization: `Bearer ${token}`,
            },
            reconnectDelay: 5000,
            onConnect: (frame) => {
                console.log('Connected: ', frame);
                clientRef.current = client;
            },
            onWebSocketError: (error) => console.error('WebSocket error', error),
            onStompError: (frame) => console.error('Broker error:', frame.headers['message']),
        });

        client.activate();

        return () => {
            client.deactivate();
        };
    }, [token]);

    //subrice to receive messages in real-time
    useEffect(() => {
        if (
            clientRef.current &&
            clientRef.current.connected && user
        ) {
            const subscription = clientRef.current.subscribe(
                `/topic/notification/${user.email}`,
                (message) => {
                    const newNotification = JSON.parse(message.body);
                    setNotifications(prev => [newNotification, ...prev]);
                    console.log("new message: ", newNotification);
                }
            );

            return () => subscription.unsubscribe();
        }
    }, [clientRef.current?.connected]);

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
                            <NotificationsOffIcon className={cn("icon-noti")}/>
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