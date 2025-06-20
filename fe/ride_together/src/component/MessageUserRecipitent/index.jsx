import { Button, Grid, Typography } from "@mui/material";
import Avatar from "../Avatar";
import style from "./MessageUserRecipient.module.css";
import classNames from "classnames/bind";
import { useContext, useEffect, useRef, useState } from "react";
import { getImage } from "../../services/imageService";
import { useNavigate } from "react-router-dom";
import { routes } from "../../config/routes";
import { AuthContext } from "../../context/AuthContext";
import { Client } from "@stomp/stompjs";
import { getMessages } from "../../services/conversationService";
import { getLastWord } from "../../utils/stringUtils";
import GroupAvatars from "../GroupAvatars";

const cn = classNames.bind(style);

export default function MessageUserRecipient({
    showMessage, showProfile, conversation,
    userReceive, setIsUpdate
}) {
    const [avatarSrc, setAvatarSrc] = useState("")
    const navigate = useNavigate()
    const [message, setMessage] = useState()
    const { token, user } = useContext(AuthContext);
    const clientRef = useRef(null);
    const [userConversation, setUserConversation] = useState()

    //get image
    useEffect(() => {
        (async () => {
            if (conversation && user) {
                if (conversation.type == "PRIVATE") {
                    var userConversation = ""
                    conversation.userConversations.forEach(element => {
                        if (element.user.email != user.email) {
                            userConversation = element.user
                        }
                    });
                    setUserConversation(userConversation)
                    const avatarUrl = userConversation.avatar;
                    const lastSlashIndex = avatarUrl.lastIndexOf("/");
                    const fileName = avatarUrl.substring(lastSlashIndex + 1);
                    const image = await getImage({
                        folder: "AVATAR",
                        fileName: fileName,
                        userEmail: userConversation.email
                    });
                    if (image) {
                        setAvatarSrc(image);
                    }
                }
            }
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

    //Handle fetch messages
    async function handleGetMessages() {
        try {
            if (conversation) {
                const data = await getMessages({
                    id: conversation.id,
                    page: 1,
                    size: 100
                });
                if (data.code == 200) {
                    console.log(data)
                    setMessage(data.result.data[data.result.data.length - 1]);
                }
            }
        }
        catch (error) {
            console.error("Error creating booking:", error);
        }
    }
    useEffect(
        () => {
            handleGetMessages()
        }, [conversation]
    )

    //Connect to websocket backend and subcribe to receive message
    useEffect(() => {
        const client = new Client({
            brokerURL: 'ws://localhost:8080/ws',
            connectHeaders: {
                Authorization: `Bearer ${token}`,
            },
            reconnectDelay: 5000,
            onConnect: (frame) => {
                console.log('Connected: ' + frame);
                if (conversation?.id) {
                    client.subscribe('/topic/conversation/' + conversation.id, (greeting) => {
                        setMessage(JSON.parse(greeting.body));
                        setIsUpdate(new Date())
                        console.log("res = ", greeting)
                    });
                }
            },
            onWebSocketError: (error) => {
                console.error('WebSocket error', error);
            },
            onStompError: (frame) => {
                console.error('Broker error:', frame.headers['message']);
            },
        });
        client.activate();
        clientRef.current = client;
        return () => {
            if (client && client.connected) {
                client.deactivate();
            }
        };
    }, [conversation, user, userReceive]);

    return (
        <>
            {
                showProfile ? (
                    <>
                        <Grid
                            container
                            justifyContent={"center"}
                            size={12}
                            alignItems={"center"}
                            textAlign={"center"}
                        >
                            <Avatar avatarSrc={avatarSrc}
                                width={96} height={96}
                            />
                        </Grid>
                        <Grid size={12}
                            textAlign={"center"}
                        >
                            <Typography className={cn("name")} fontWeight={"bold"} marginBottom={1}
                            >{userReceive?.fullName}</Typography>
                            <Button
                                onClick={() => navigate(routes.profile.replace(":id", userReceive?.id))}
                                variant="contained" color="info" size="small">
                                <Typography textTransform={"none"}
                                >
                                    Xem trang cá nhân
                                </Typography>
                            </Button>
                        </Grid>
                    </>
                ) :
                    (
                        <>
                            {
                                showMessage ?
                                    <>
                                        {
                                            // message &&
                                            <>
                                                <Grid
                                                    container
                                                    onClick={() => navigate(`?conversation=${conversation.id}`, { replace: true })
                                                    }
                                                    justifyContent={"center"}
                                                    size={3}
                                                    alignItems={"center"}
                                                >
                                                    {
                                                        conversation.type == "PUBLIC" ?
                                                            <GroupAvatars
                                                                users={conversation.userConversations.map(a => a.user)}
                                                                width={23}
                                                                height={23}
                                                            />
                                                            :
                                                            <Avatar avatarSrc={avatarSrc}
                                                            />
                                                    }
                                                </Grid>

                                                <Grid
                                                    onClick={() => navigate(`?conversation=${conversation.id}`, { replace: true })
                                                    }
                                                    size={9}>
                                                    {
                                                        conversation.type != "PUBLIC" ? (
                                                            <>
                                                                {
                                                                    userReceive &&
                                                                    <div className={cn("name")}
                                                                    >{userReceive?.fullName}</div>
                                                                }
                                                                {
                                                                    userConversation &&
                                                                    <div className={cn("name")}
                                                                    >{userConversation?.fullName}</div>
                                                                }

                                                            </>
                                                        ) : (
                                                            <>
                                                                {
                                                                    <div className={cn("name")}
                                                                    >{conversation?.name}</div>
                                                                }
                                                            </>
                                                        )

                                                    }
                                                    {
                                                        showMessage && message ?
                                                            <div className={cn("message")}>{
                                                                message?.senderUser.email == user?.email ?
                                                                    "Bạn: " + message?.content :
                                                                    getLastWord(message?.senderUser.fullName) + ": " + message?.content}</div> :
                                                            <Typography
                                                                fontWeight={"bold"}
                                                                fontSize={"13px"} className={cn("online")}>
                                                                Đang hoạt động
                                                            </Typography>
                                                    }
                                                </Grid>
                                            </>
                                        }
                                    </>
                                    :
                                    <>
                                        <Grid
                                            container
                                            onClick={() => navigate(`?conversation=${conversation.id}`, { replace: true })
                                            }
                                            justifyContent={"center"}
                                            size={3}
                                            alignItems={"center"}
                                        >
                                            <Avatar avatarSrc={avatarSrc}
                                            />
                                        </Grid>

                                        <Grid
                                            onClick={() => navigate(`?conversation=${conversation.id}`, { replace: true })
                                            }
                                            size={9}>
                                            {
                                                userReceive &&
                                                <div className={cn("name")}
                                                >{userReceive?.fullName}</div>
                                            }
                                            {
                                                userConversation &&
                                                <div className={cn("name")}
                                                >{userConversation?.fullName}</div>
                                            }
                                            {
                                                showMessage ?
                                                    <div className={cn("message")}>{
                                                        message?.senderUser.email == user?.email ?
                                                            "Bạn: " + message?.content :
                                                            getLastWord(message?.senderUser.fullName) + ": " + message?.content}</div> :
                                                    <Typography
                                                        fontWeight={"bold"}
                                                        fontSize={"13px"} className={cn("online")}>
                                                        Đang hoạt động
                                                    </Typography>
                                            }
                                        </Grid>
                                    </>
                            }

                        </>
                    )
            }
        </>
    )
}