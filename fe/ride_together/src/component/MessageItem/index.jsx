import { Grid, Typography } from "@mui/material";
import Avatar from "../Avatar";
import style from "./MessageItem.module.css"
import classNames from "classnames/bind";
import { useContext, useEffect, useState } from "react";
import { getImage } from "../../services/imageService";
import ReplyIcon from '@mui/icons-material/Reply';
import { getLastWord } from "../../utils/stringUtils";
import { formatDateTime } from "../../utils/formatDate";
import { AuthContext } from "../../context/AuthContext";
import useStompClient from "../../hooks/useStompClient";
const cn = classNames.bind(style)
export default function MessageItem({
    message, isSend, userSender, size, index, setReplyMessage
}) {
    const [showReplyIcon, setShowReplyIcon] = useState(false)
    const [avatarSrc, setAvatarSrc] = useState("")
    const [showSeen, setShowSeen] = useState(false)
    const { token } = useContext(AuthContext)
    const { client, connected } = useStompClient(token);
    const [isOnline, setIsOnline] = useState(userSender?.online)

    //get image
    useEffect(() => {
        (async () => {
            if (userSender) {
                const avatarUrl = userSender.avatar;
                const lastSlashIndex = avatarUrl.lastIndexOf("/");
                const fileName = avatarUrl.substring(lastSlashIndex + 1);
                const image = await getImage({
                    folder: "AVATAR",
                    fileName: fileName,
                    userEmail: userSender.email
                });
                if (image) {
                    setAvatarSrc(image);
                }
            }
        })();
    }, [userSender]
    )

    //Handle subscribe user online channel
    useEffect(() => {
        console.log("conect OK")
        if (client && connected && userSender) {
            const sub = client.subscribe(`/topic/userOnline/${userSender.email}`, (msg) => {
                const newMessage = JSON.parse(msg.body);
                console.log("online = ", newMessage)
                setIsOnline(newMessage.online)
            });

            return () => sub.unsubscribe();
        }
    }, [connected]);

    useEffect(
        () => {
            if (index == size - 1) {
                setShowSeen(true)
            }
        }, [message]
    )

    return (
        <>
            {
                !isSend &&
                <Grid
                    container
                    justifyContent={"center"}
                    size={1}
                    alignItems={"center"}
                >
                    <Avatar avatarSrc={avatarSrc} isOnline={isOnline} width={32} height={32}
                    />
                </Grid>
            }
            <Grid size="auto"
                onClick={() => setShowSeen(!showSeen)}
                direction={"column"} container
                onMouseLeave={() => setShowReplyIcon(false)}
                onMouseEnter={() => setShowReplyIcon(true)}
                marginRight={1}
            >
                {
                    message?.replyMessage &&
                    <>
                        <Typography className={cn("reply")}
                            fontSize={"12px"} marginRight={1}
                        >
                            <ReplyIcon style={{ cursor: "pointer" }} />
                            Trả lời {getLastWord(message.replyMessage.senderUser.fullName)}
                        </Typography>
                        <div className={cn("reply-message")}>
                            <div className={cn("content")}>{message.replyMessage.content}</div>
                        </div>
                    </>
                }
                {
                    !isSend ?
                        <>
                            <Grid className={cn("reply-icon-message")}>
                                <Grid size="auto">
                                    <div className={cn("message")}
                                    >{message.content}</div>
                                </Grid>
                                <Grid size="auto" onClick={() => setReplyMessage(message)}>
                                    {
                                        showReplyIcon &&
                                        <div>
                                            <ReplyIcon className={cn("reply-icon")}
                                                titleAccess="Trả lời"
                                            />
                                        </div>
                                    }
                                </Grid>
                            </Grid>
                            <div className={cn("time")}>{formatDateTime(message.createdAt)}</div>
                        </>
                        :
                        <Grid marginRight={1} display={"block"}>
                            <div className={cn("message-send")}
                            >{message.content}</div>
                            <div className={cn("time")}>{formatDateTime(message.createdAt)}</div>
                        </Grid>
                }


                <Grid container alignItems={"center"}>
                    {
                        message.messageRecipients?.map(it =>
                            it.seen && showSeen && isSend && (
                                <Avatar user={it.user} width={22} height={22} />
                            )
                        )
                    }
                </Grid>
            </Grid >

        </>
    )
}