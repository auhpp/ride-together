import { Grid, Typography } from "@mui/material";
import Avatar from "../Avatar";
import style from "./ChatUserRecipient.module.css";
import classNames from "classnames/bind";
import { useContext, useEffect, useState } from "react";
import { getImage } from "../../services/imageService";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import useStompClient from "../../hooks/useStompClient";
import { formatDate } from "../../utils/formatDate";
import { findUserById } from "../../services/userService";

const cn = classNames.bind(style);

export default function ChatUserRecipient({
    conversation
}) {
    const [avatarSrc, setAvatarSrc] = useState("")
    const navigate = useNavigate()
    const { token, user } = useContext(AuthContext);
    const { client, connected } = useStompClient(token);
    const [userReceive, setUserReceive] = useState();
    const [isOnline, setIsOnline] = useState(false)
    const [lastSeen, setLastSeen] = useState("")
    const [lastOnline, setLastOnline] = useState()
    console.log("us r", userReceive)

    const fetchInfoUser = async (id) => {
        const data = await findUserById({ id: id })
        if (data.code == 200) {
            setUserReceive(data.result)
            setIsOnline(data.result.online)
        }
    }

    useEffect(
        () => {
            if (conversation?.userConversations) {
                var id = ""
                conversation.userConversations.forEach(
                    a => {
                        if (a.user.id != user.id) {
                            id = a.user.id;
                        }
                    }
                );
                fetchInfoUser(id)
            }
        }, [conversation]
    )

    //Handle set active state of user
    useEffect(() => {
        if (conversation && isOnline == false && userReceive && conversation.type === "PRIVATE") {
            console.log("render")
            const now = new Date();
            let past = null;

            if (lastOnline) {
                past = new Date(lastOnline);
            } else if (userReceive?.lastSeen) {
                past = new Date(userReceive.lastSeen);
            }

            if (past) {
                const diffInSeconds = Math.floor((now - past) / 1000);

                if (diffInSeconds < 60) {
                    setLastSeen("Hoạt động " + diffInSeconds + " giây trước");
                } else if (diffInSeconds < 3600) {
                    setLastSeen("Hoạt động " + Math.floor(diffInSeconds / 60) + " phút trước");
                } else if (diffInSeconds < 86400) {
                    setLastSeen("Hoạt động " + Math.floor(diffInSeconds / 3600) + " giờ trước");
                } else {
                    setLastSeen("Hoạt động ngày " + formatDate(past));
                }
            } else {
                setLastSeen("Không rõ thời gian hoạt động gần nhất");
            }
        }
    }, [isOnline, conversation, lastOnline, userReceive]);


    //get image
    useEffect(() => {
        (async () => {
            if (userReceive) {
                const avatarUrl = userReceive.avatar;
                const lastSlashIndex = avatarUrl.lastIndexOf("/");
                const fileName = avatarUrl.substring(lastSlashIndex + 1);
                const image = await getImage({
                    folder: "AVATAR",
                    fileName: fileName,
                    userEmail: userReceive.email
                });
                if (image) {
                    setAvatarSrc(image);
                }
            }
        })();
    }, [userReceive, conversation, user]
    )

    //Handle subscribe user online channel
    useEffect(() => {
        console.log("conect OK")
        if (client && connected && userReceive) {
            const sub = client.subscribe(`/topic/userOnline/${userReceive.email}`, (msg) => {
                const newMessage = JSON.parse(msg.body);
                console.log("online = ", newMessage)
                setLastOnline(newMessage.lastSeen)
                setIsOnline(newMessage.online)
            });

        }
    }, [connected]);

    return (
        <>
            <Grid
                container
                onClick={() => navigate(`?conversation=${conversation?.id}`, { replace: true })
                }
                justifyContent={"center"}
                size={3}
                alignItems={"center"}
            >
                <Avatar avatarSrc={avatarSrc}
                />
            </Grid>

            <Grid
                onClick={() => navigate(`?conversation=${conversation?.id}`, { replace: true })
                }
                size={9}>
                {
                    userReceive &&
                    <div className={cn("name")}
                    >{userReceive?.fullName}</div>
                }
                {
                    isOnline &&
                    <Typography
                        fontWeight={"bold"}
                        fontSize={"13px"} className={cn("online")}>
                        Đang hoạt động
                    </Typography>
                }
                {
                    !isOnline && lastSeen &&
                    <Typography
                        fontWeight={"bold"}
                        fontSize={"13px"}

                        className={cn("offline")}>
                        {lastSeen}
                    </Typography>
                }
            </Grid>
        </>
    )
}