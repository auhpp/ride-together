import { Box, Button, Drawer, Grid, List, ListItem, ListItemButton, Paper, TextField, Toolbar, Typography } from "@mui/material";
import MessageUserRecipient from "../../component/MessageUserRecipitent";
import style from "./Chat.module.css";
import classNames from "classnames/bind";
import MessageItem from "../../component/MessageItem";
import { Client } from "@stomp/stompjs";
import { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "./../../context/AuthContext";
import ChatUserRecipientList from "../../component/ChatUserRecipientList";
import ChatContent from "../../component/ChatContent";
import { useLocation } from "react-router-dom";
const cn = classNames.bind(style);

export default function Chat() {
    const location = useLocation()
    const user = location.state?.user
    const [userReceive, setUserRecieve] = useState()
    const userEmails = location.state?.userEmails
    const [isUpdate, setIsUpdate] = useState(new Date())

    useEffect(
        () => {
            setUserRecieve(user)
        }, [user]
    )


    useEffect(
        () => {
            console.log(userEmails)
        }, [userEmails]
    )
    return (
        <>
            <Grid container className={cn("inner-content")}>
                <Grid item size={3} className={cn("content-left")}>
                    <div className={cn("head-title")}>
                        <Typography>Tin nhắn</Typography>
                    </div>
                    <ChatUserRecipientList
                        setUserReceive={setUserRecieve}
                        setIsUpdate={setIsUpdate}
                        isUpdate={isUpdate}
                    />
                </Grid>

                <Grid size={9} container className={cn("content-right")}>
                    <ChatContent
                        userEmails={userEmails}
                        setUserReceive={setUserRecieve}
                        userReceive={userReceive}
                        setIsUpdate={setIsUpdate}
                    />
                </Grid>
            </Grid>
        </>
    )
}