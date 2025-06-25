import { Grid, List, ListItem, ListItemButton, Paper, Typography } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import useStompClient from "../../hooks/useStompClient";
import { getConversations } from "../../services/conversationService";
import { AuthContext } from "../../context/AuthContext";
import MessageRecipient from "../../component/MessageRecipient";
import style from "./NotificationMessage.module.css";
import classNames from "classnames/bind";
import { useLocation, useNavigate } from "react-router-dom";
import CloseIcon from '@mui/icons-material/Close';
import { routes } from "../../config/routes";
const cn = classNames.bind(style)

export default function NotificationMessage() {
    const [conversations, setConversations] = useState([])
    const [notifiMessages, setNotifiMessages] = useState([])
    const { token, user } = useContext(AuthContext);
    const { client, connected } = useStompClient(token);
    const [opentNoti, setOpenNoti] = useState(false)
    const location = useLocation()
    const pathname = location.pathname
    const navigate = useNavigate()

    //Get conversations
    async function fetchConversations() {
        const data = await getConversations({
            page: 1,
            size: 100
        });
        if (data.code === 200) {
            setConversations(data.result.data);
        }
    }
    useEffect(
        () => {
            fetchConversations()
        }, []
    )

    //Handle subscribe new message channel
    useEffect(() => {
        console.log("conect OK")
        if (client && connected && user) {
            const sub = client.subscribe('/topic/newMessage/' + user.email, (greeting) => {
                const newMessage = JSON.parse(greeting.body);
                if (newMessage.senderUser.id !== user.id) {
                    setOpenNoti(true)
                    setNotifiMessages(prev => {
                        const found = prev.find(a => a.conversation.id === newMessage.conversation.id);
                        if (found) {
                            return prev;
                        } else {
                            return [...prev, newMessage];
                        }
                    });
                }

                console.log("res = ", greeting)
            });

            return () => sub.unsubscribe();
        }
    }, [connected, user]);

    return (
        <>
            {
                opentNoti && !pathname.includes("/direct") &&
                <Paper
                    elevation={3}
                    style={{
                        position: "absolute",
                        zIndex: 10,
                        bottom: 0,
                        right: 8,
                        width: 400,
                        maxHeight: 200,
                        overflowY: "auto"
                    }}
                    className={cn("notifi-message")}
                >
                    <Grid container justifyContent={"space-between"} alignItems={"center"}>
                        <Typography fontWeight={"bold"}>Bạn có tin nhắn mới !</Typography>
                        <CloseIcon className={cn("close-icon")} onClick={() => {
                            setOpenNoti(false)
                            setNotifiMessages([])
                        }
                        } />

                    </Grid>
                    <List>
                        {
                            notifiMessages && notifiMessages.map(
                                it => (
                                    <>
                                        {
                                            it.senderUser.id != user.id && (<>
                                                <ListItem
                                                    style={{ display: "inline-block" }}
                                                    onClick={() => {
                                                        setNotifiMessages([])
                                                        setOpenNoti(false)
                                                        navigate(routes.chat +
                                                            `?conversation=${it.conversation.id}`, { replace: true })
                                                    }


                                                    }
                                                >
                                                    <Grid size={12} container direction={'row'} spacing={1}>
                                                        <ListItemButton
                                                        >
                                                            <MessageRecipient
                                                                conversation={it.conversation}
                                                            />
                                                        </ListItemButton>
                                                    </Grid>
                                                </ListItem>
                                            </>

                                            )
                                        }
                                    </>
                                )
                            )
                        }
                    </List>
                </Paper>
            }
        </>
    )
}