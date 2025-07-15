import { Grid, Typography } from "@mui/material";
import Avatar from "../Avatar";
import style from "./MessageItem.module.css"
import classNames from "classnames/bind";
import { forwardRef, useContext, useEffect, useState } from "react";
import { getImage } from "../../services/imageService";
import ReplyIcon from '@mui/icons-material/Reply';
import { getLastWord } from "../../utils/stringUtils";
import { formatDateTime, formatTime } from "../../utils/formatDate";
import { AuthContext } from "../../context/AuthContext";
import useStompClient from "../../hooks/useStompClient";
const cn = classNames.bind(style)
const MessageItem = forwardRef(function MessageItem({
    message, isSend, userSender, setReplyMessage, showSeenDefault, scrollToMessage, highlight, highlightKey
}, ref) {
    const [showReplyIcon, setShowReplyIcon] = useState(false)
    const [avatarSrc, setAvatarSrc] = useState("")
    const [showSeen, setShowSeen] = useState(showSeenDefault)
    const { token } = useContext(AuthContext)
    const { client, connected } = useStompClient(token);
    const [isOnline, setIsOnline] = useState(userSender?.online)
    const [isHighlight, setIsHighlight] = useState(false);
    useEffect(() => {
        if (highlight) {
            setIsHighlight(true);
            const timeout = setTimeout(() => setIsHighlight(false), 1500); // 1.5s
            return () => clearTimeout(timeout);
        }
    }, [highlight, highlightKey]);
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
                setIsOnline(newMessage.online)
            });

        }
    }, [connected]);

    // Update showSeen when change showSeenDefault
    useEffect(() => {
        setShowSeen(showSeenDefault);
    }, [showSeenDefault]);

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
            <Grid ref={ref} size="auto"
                onClick={() => setShowSeen(!showSeen)}
                direction={"column"} container
                onMouseLeave={() => setShowReplyIcon(false)}
                onMouseEnter={() => setShowReplyIcon(true)}
                marginRight={1}
                className={cn("message-item", { highlight: isHighlight })}
            >
                {
                    message?.replyMessage &&
                    <>
                        <div onClick={e => {
                            e.stopPropagation();
                            if (message.replyMessage) {
                                scrollToMessage && scrollToMessage(message.replyMessage.id);
                            }
                        }} style={{ cursor: "pointer" }}
                        >
                            <Typography className={cn("reply")}
                                fontSize={"12px"} marginRight={1}

                            >
                                <ReplyIcon style={{ cursor: "pointer" }} />
                                Trả lời {getLastWord(message.replyMessage.senderUser.fullName)}
                            </Typography>
                            <div className={cn("reply-message")}>
                                <div className={cn("content")}>{message.replyMessage.content}</div>
                            </div>
                        </div>
                    </>
                }
                {
                    !isSend ?
                        <>
                            <Grid className={cn("reply-icon-message")}>
                                <Grid size="auto" className={cn("message")}>
                                    <div
                                    >{message.content}</div>
                                    <div className={cn("time")}>{formatTime(message.createdAt)}</div>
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

                        </>
                        :
                        <Grid display={"block"} className={cn("message-send")}>
                            <div
                            >{message.content}</div>
                            <div className={cn("time")}>{formatTime(message.createdAt)}</div>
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
})

export default MessageItem;