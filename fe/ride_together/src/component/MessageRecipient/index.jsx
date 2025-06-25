import { Grid } from "@mui/material";
import Avatar from "../Avatar";
import style from "./MessageRecipient.module.css";
import classNames from "classnames/bind";
import { useContext, useEffect, useRef, useState } from "react";
import { getImage } from "../../services/imageService";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { getMessages } from "../../services/conversationService";
import { getLastWord } from "../../utils/stringUtils";
import GroupAvatars from "../GroupAvatars";
import useStompClient from "../../hooks/useStompClient";

const cn = classNames.bind(style);

export default function MessageRecipient({
    conversation
}) {
    const [avatarSrc, setAvatarSrc] = useState("")
    const navigate = useNavigate()
    const [message, setMessage] = useState()
    const { token, user } = useContext(AuthContext);
    const [userConversation, setUserConversation] = useState()
    const { client, connected } = useStompClient(token);

    //get image
    useEffect(() => {
        (async () => {
            if (conversation && user) {
                if (conversation.type == "PRIVATE") {
                    var userConversation = ""
                    conversation.userConversations?.forEach(element => {
                        if (element.user.email != user.email) {
                            userConversation = element.user
                        }
                    });
                    setUserConversation(userConversation)
                    const avatarUrl = userConversation.avatar;
                    const lastSlashIndex = avatarUrl?.lastIndexOf("/");
                    const fileName = avatarUrl?.substring(lastSlashIndex + 1);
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
        })();
    }, [conversation, user]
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
        console.log("conect OK")
        if (client && connected && conversation) {
            const sub = client.subscribe('/topic/conversation/' + conversation.id, (greeting) => {
                setMessage(JSON.parse(greeting.body));
                console.log("res = ", greeting)
            });

            return () => sub.unsubscribe();
        }
    }, [connected, conversation, user]);

    return (
        <>
            <Grid
                container
                onClick={() =>
                    navigate(`?conversation=${conversation.id}`, { replace: true })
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
                    message ?
                        <div className={cn("message")}>{
                            message?.senderUser.email == user?.email ?
                                "Bạn: " + message?.content :
                                getLastWord(message?.senderUser.fullName) + ": " + message?.content}</div>
                        : ""
                }
            </Grid>
        </>
    )
}