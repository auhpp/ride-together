import { Grid, Typography } from "@mui/material";
import Avatar from "../Avatar";
import style from "./Notification.module.css";
import classNames from "classnames/bind";
import LongMenu from "./../LongMenu";
import { getImage } from "../../services/imageService";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteNotification, seenNotification } from "../../services/notificationService";
import { formatDateTime } from "../../utils/formatDate";
const cn = classNames.bind(style)
export default function NotificationItem({
    notification, setNotifications
}) {
    const [avatarSrc, setAvatarSrc] = useState(undefined)
    const navigate = useNavigate()
    const [isUpdateAvatar, setIsUpdateAvatar] = useState(new Date());

    //Handle delete a notification
    async function handleDeleteNotification() {
        try {
            if (notification) {
                const data = await deleteNotification({
                    id: notification.id
                });
                if (data.code == 200) {
                    setNotifications(prev => {
                        const next = prev.filter(a => a.id !== notification.id);
                        return next.length === prev.length ? prev : next;
                    });
                    setIsUpdateAvatar(new Date())
                }
            }
        }
        catch (error) {
            console.error("Error creating booking:", error);
        }
    }

    const options = [
        {
            label: "Xóa thông báo này",
            onClick: handleDeleteNotification
        }
    ];


    // get image
    useEffect(() => {
        (async () => {
            if (notification) {
                const avatarUrl = notification.notificationSubject.image;
                const firstSlashIndex = avatarUrl.indexOf("/");
                const lastSlashIndex = avatarUrl.lastIndexOf("/");
                const fileName = avatarUrl.substring(lastSlashIndex + 1);
                const email = avatarUrl.substring(firstSlashIndex + 1, lastSlashIndex)
                const image = await getImage({
                    folder: "AVATAR",
                    fileName: fileName,
                    userEmail: email
                });
                if (image) {
                    setAvatarSrc(image);
                }
            }
        })();
    }, [notification]
    )


    const handleSeenNoti = async () => {
        const data = await seenNotification({ id: notification.id })
    }
    return (
        <>
            {
                notification && (
                    <Grid container direction={"row"} alignItems={"center"} marginBlock={1}
                        className={cn("noti-item")}
                        onClick={() => {
                            handleSeenNoti()
                            navigate(notification.url)
                        }
                        }
                    >
                        <Grid size={2}>
                            <Avatar avatarSrc={avatarSrc} width={56} height={56} />
                        </Grid>
                        <Grid size={9} style={{ display: "flex", alignItems: "center" }}>
                            <div style={{ flex: 1 }}>
                                <Typography className={cn("noti-content")}>
                                    {notification.decorators?.length > 0 ? (() => {
                                        const deco = notification.decorators[0];
                                        const start = deco.offset;
                                        const end = deco.offset + deco.length;
                                        const before = notification.content.slice(0, start);
                                        const highlight = notification.content.slice(start, end);
                                        const after = notification.content.slice(end);
                                        return (
                                            <>
                                                {before}
                                                <strong>{highlight}</strong>
                                                {after}
                                            </>
                                        );
                                    })() : notification.content}
                                </Typography>
                                <div className={cn("time")}>{formatDateTime(notification.createdAt)}</div>
                            </div>

                            {!notification.seen && (
                                <span style={{
                                    width: 10,
                                    height: 10,
                                    borderRadius: "50%",
                                    backgroundColor: "#1976d2", // xanh MUI
                                    display: "inline-block",
                                    marginLeft: 8
                                }} />
                            )}
                        </Grid>
                        <Grid size={1}>
                            <LongMenu
                                options={options}
                            />
                        </Grid>
                    </Grid>
                )
            }
        </>
    )
}