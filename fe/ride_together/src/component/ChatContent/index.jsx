import { Button, Grid, List, TextField, Typography } from "@mui/material";
import MessageUserRecipient from "../MessageUserRecipitent";
import MessageItem from "../MessageItem";
import style from "./ChatContent.module.css";
import classNames from "classnames/bind";
import { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import { Client } from "@stomp/stompjs";
import { createConversation, findConversationId, getMessages, updateConversation } from "../../services/conversationService";
import InboxIcon from '@mui/icons-material/Inbox';
import { useLocation } from "react-router-dom";
import GroupAvatars from "../GroupAvatars";
import CloseIcon from '@mui/icons-material/Close';
import LongMenu from "../LongMenu";
import StringForm from "../StringForm";
import ModalWarningDelete from "../ModalWarningDelete";

const cn = classNames.bind(style)

export default function ChatContent({
    userReceive, setUserReceive, setIsUpdate
}) {
    const [messageRequest, setMessageRequest] = useState("");
    const { token, user } = useContext(AuthContext);
    const clientRef = useRef(null);
    const [messages, setMessages] = useState([])
    const bottomRef = useRef(null);
    const [conversation, setConversation] = useState();
    const location = useLocation()
    const searchParams = new URLSearchParams(location.search);
    const conversationId = Number(searchParams.get("conversation") || 0);
    const [isPublic, setIsPublic] = useState(false)
    const [users, setUsers] = useState()
    const [replyMessage, setReplyMessage] = useState()
    const [openChangeNameForm, setOpenChangeNameForm] = useState(false);
    const [nameGroup, setNameGroup] = useState("");
    const [openWaringModal, setOpenWarningModal] = useState(false);

    //Handle show warning modal
    const handleShowModal = () => {
        setOpenWarningModal(true)
    }

    //Handle show change name form
    const handleShowFormChangeName = () => {
        setOpenChangeNameForm(true)
    }

    //Handle delete group
    async function handleDeleteGroup() {
        try {
            if (conversationId) {
                const data = await updateConversation({
                    id: conversationId,
                    status: "INACTIVE"
                });
                if (data.code == 200) {
                    setConversation(data.result)
                    setOpenWarningModal(false)
                }

            }
        }
        catch (error) {
            console.error("Error creating booking:", error);
        }
    }

    //Hanlde change group name
    async function handleChangeNameGroup() {
        try {
            if (conversationId) {
                const data = await updateConversation({
                    id: conversationId,
                    name: nameGroup
                });
                if (data.code == 200) {
                    setConversation(data.result)
                    setOpenChangeNameForm(false)
                }

            }
        }
        catch (error) {
            console.error("Error creating booking:", error);
        }
    }

    //Options will display on header of group chat
    const options = [
        {
            label: "Xóa nhóm",
            onClick: handleShowModal
        },
        {
            label: "Đổi tên nhóm",
            onClick: handleShowFormChangeName
        }
    ];

    //Handle create a conversation
    async function handleCreateConversation() {
        try {
            if (user && !conversationId) {
                if (userReceive) {
                    const data = await createConversation({
                        type: "PRIVATE",
                        userConversations: [
                            {
                                role: "MEMBER",
                                userId: userReceive?.id
                            },
                            {
                                role: "MEMBER",
                                userId: user?.id
                            },
                        ]
                    });
                    if (data.code == 201) {
                        setConversation(data.result)
                        setIsUpdate(new Date())
                    }
                }
            }
        }
        catch (error) {
            console.error("Error creating booking:", error);
        }
    }

    //Find a conversation by id 
    useEffect(() => {
        (async () => {
            if (conversationId) {
                const data = await findConversationId({
                    id: conversationId
                });
                if (data.code == 200) {
                    setConversation(data.result);
                }
            }
        })();
    }, [conversationId]
    )

    //Get user receive message, set conversation type, set user conversations and fetch messages of this conversation
    useEffect(
        () => {
            if (conversation) {
                if (conversation.type == "PRIVATE" && !userReceive) {
                    var userConversation = ""
                    conversation.userConversations.forEach(element => {
                        if (element.user.email != user.email) {
                            userConversation = element.user
                        }
                    });
                    setUserReceive(userConversation)
                }
                if (conversation.userConversations) {
                    console.log(conversation)
                    setIsPublic(conversation.type === "PUBLIC")
                    setUsers(conversation.userConversations.map(
                        a => a.user
                    ))
                }
            }
            //Fetch messages
            const fetchMessages = async () => {
                try {
                    if (conversation) {
                        const data = await getMessages({
                            id: conversation.id,
                            page: 1,
                            size: 100,
                        });

                        if (data.code === 200) {
                            setMessages(Array.isArray(data.result.data) ? data.result.data : []);
                        }
                    }
                } catch (error) {
                    console.error("Error getting messages:", error);
                }
            };

            fetchMessages();
        }, [conversation]
    )

    useEffect(
        () => {
            handleCreateConversation()
        }, [userReceive]
    )

    //Connect to websocket backend
    useEffect(() => {
        const client = new Client({
            brokerURL: 'ws://localhost:8080/ws',
            connectHeaders: {
                Authorization: `Bearer ${token}`,
            },
            reconnectDelay: 5000,
            onConnect: () => {
                console.log('Connected');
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


    // Call seenMessage
    useEffect(() => {
        if (
            clientRef.current &&
            clientRef.current.connected &&
            messages.length > 0
        ) {
            const unseenMessageIds = messages
                .filter(msg => !msg.seen && msg.senderId !== user.id)
                .map(msg => msg.id);

            if (unseenMessageIds.length > 0) {
                clientRef.current.publish({
                    destination: "/app/seenMessage",
                    body: JSON.stringify({ messageId: unseenMessageIds }),
                });
            }
        }
        //sroll to bottom
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    //subrice to receive messages in real-time
    useEffect(() => {
        if (
            clientRef.current &&
            clientRef.current.connected &&
            conversation?.id
        ) {
            const subscription = clientRef.current.subscribe(
                `/topic/conversation/${conversation.id}`,
                (message) => {
                    const newMessage = JSON.parse(message.body);
                    setMessages(prev => [...prev, newMessage]);
                    console.log("new message: ", newMessage);

                    // Seen message after receive
                    if (
                        clientRef.current &&
                        clientRef.current.connected &&
                        newMessage.senderId !== user.id
                    ) {
                        clientRef.current.publish({
                            destination: "/app/seenMessage",
                            body: JSON.stringify({ messageId: [newMessage.id] }),
                        });
                    }
                }
            );

            return () => subscription.unsubscribe();
        }
    }, [conversation?.id, clientRef.current?.connected]);

    // Subscribe seen message
    useEffect(() => {
        if (clientRef.current && clientRef.current.connected) {
            const subscription = clientRef.current.subscribe('/user/queue/seenMessage', (message) => {
                const updatedMessage = JSON.parse(message.body);

                setMessages(prev =>
                    prev.map(msg => {
                        if (msg.id === updatedMessage.id) {
                            return updatedMessage; 
                        }
                        return msg;
                    })
                );
            });

            return () => subscription.unsubscribe();
        }
    }, [clientRef.current?.connected]);

    //hadle send message
    function sendName() {
        if (clientRef.current && clientRef.current.connected && conversation) {
            clientRef.current.publish({
                destination: "/app/sendMessage",
                body: JSON.stringify({
                    content: messageRequest, conversationId: conversation.id,
                    replyMessageId: replyMessage ? replyMessage.id : ""
                })
            });
            setMessageRequest("")
        } else {
            console.error("WebSocket chưa kết nối");
        }
    }
    return (
        <>
            {
                conversation &&
                <>
                    {
                        messages.length == 0 && !userReceive && !isPublic ?
                            <Grid size={12} className={cn("content-body")} container justifyContent={"center"} alignItems={"center"}>
                                <Grid container alignItems={"center"} justifyContent={"center"}
                                    direction={"column"}
                                >
                                    <InboxIcon style={{ fontSize: 100 }} className={cn("inbox-icon")} />
                                    <Typography fontSize={"22px"} className={cn("title")}>Nhắn tin</Typography>

                                </Grid>
                            </Grid> :
                            <>
                                <Grid size={12} container className={cn("content-header")}>
                                    <Grid item size={12} container height="fit-content"
                                        alignItems={"center"}
                                        className={cn("info-user")}>
                                        <Grid item size={11} container padding="16px" height="fit-content">
                                            <Grid item size={4} container height="fit-content">
                                                {
                                                    isPublic ?
                                                        <GroupAvatars
                                                            users={users}
                                                            name={conversation.name}
                                                        />
                                                        :
                                                        <MessageUserRecipient
                                                            userReceive={userReceive}
                                                            showMessage={false} />
                                                }

                                            </Grid>
                                        </Grid>
                                        {
                                            conversation.type == "PUBLIC" && user.id ==
                                            conversation.userConversations.find(
                                                item => item.role == "ADMIN"
                                            ).user.id
                                            && conversation.status != "INACTIVE" &&
                                            <Grid container justifyContent={"end"} item size={1}>
                                                <LongMenu
                                                    options={options}
                                                />
                                            </Grid>
                                        }
                                    </Grid>
                                </Grid >
                                <Grid size={12} container className={cn("content-body")}>
                                    <Grid item size={12} container justifyContent={"center"} padding="16px" marginTop={2}>
                                        {
                                            isPublic ?
                                                <GroupAvatars
                                                    name={conversation.name}
                                                    users={users}
                                                />
                                                :
                                                <MessageUserRecipient
                                                    userReceive={userReceive}
                                                    showProfile={true} showMessage={false} />
                                        }
                                    </Grid>
                                    <List style={{ width: "100%" }}>
                                        {
                                            messages && messages.map(
                                                (it, index) => (
                                                    <>
                                                        {/* conntent message */}
                                                        {
                                                            it?.senderUser.id != user?.id ?
                                                                <Grid container
                                                                    alignItems={"center"}
                                                                    size={12}
                                                                    spacing={1}
                                                                    marginBlock={1}
                                                                >
                                                                    <MessageItem
                                                                        userSender={it?.senderUser}
                                                                        message={it}
                                                                        setReplyMessage={setReplyMessage}
                                                                    />
                                                                </Grid> :
                                                                <Grid container
                                                                    alignItems={"center"}
                                                                    justifyContent={"end"}
                                                                    size={12}
                                                                    spacing={1}
                                                                    marginBlock={1}
                                                                >
                                                                    <MessageItem
                                                                        size={messages.length}
                                                                        index={index}
                                                                        message={it}
                                                                        isSend={true}
                                                                    />
                                                                </Grid>
                                                        }

                                                    </>

                                                )
                                            )
                                        }
                                        <div ref={bottomRef}></div>
                                    </List>
                                </Grid>
                                <Grid size={12} container className={cn("content-footer")}>
                                    {
                                        conversation?.status == "ACTIVE" ?
                                            <Grid item size={12} container
                                                alignItems={"flex-end"}
                                                spacing={1}
                                                padding="16px" marginTop={2}
                                                className={cn("input-send")}
                                            >
                                                <Grid item size={11}>
                                                    {
                                                        replyMessage &&
                                                        <div className={cn("reply-message")}>
                                                            <div className={cn("content")}>
                                                                <span>Đang trả lời: </span>
                                                                <Typography
                                                                    marginLeft={1}
                                                                    display={"inline-block"}
                                                                    fontWeight={"bold"}>{replyMessage.senderUser.fullName}</Typography>
                                                                <div className={cn("content")}>{replyMessage.content}</div>
                                                            </div>
                                                            <CloseIcon style={{ cursor: "pointer" }}
                                                                onClick={() => { setReplyMessage("") }}
                                                            />
                                                        </div>
                                                    }
                                                    <TextField
                                                        style={{ width: "100%" }}
                                                        className={cn("message-input")}
                                                        placeholder="Tin nhắn..."
                                                        rows={2}
                                                        value={messageRequest}
                                                        onChange={(e) => setMessageRequest(e.target.value)}
                                                    />
                                                </Grid>
                                                <Grid item size={1}>
                                                    <Button variant="contained" color="primary"
                                                        onClick={sendName}
                                                    >
                                                        Gửi
                                                    </Button>
                                                </Grid>
                                            </Grid> :
                                            <Grid size={12} container textAlign={"center"} justifyContent={"center"}>
                                                <Typography fontWeight={"bold"} fontSize={"20px"} color="error">
                                                    Nhóm chat này đã được xóa
                                                </Typography>
                                            </Grid>
                                    }
                                </Grid>
                                <StringForm
                                    label={"Cập nhật tên nhóm"}
                                    open={openChangeNameForm}
                                    setOpen={setOpenChangeNameForm}
                                    value={nameGroup}
                                    setValue={setNameGroup}
                                    handleSubmit={() => handleChangeNameGroup()}
                                />
                                <ModalWarningDelete
                                    message={"Bạn có chắc muốn xóa nhóm này?"}
                                    setShow={setOpenWarningModal}
                                    show={openWaringModal}
                                    onCLickAgree={() => handleDeleteGroup()}
                                />
                            </>

                    }
                </>
            }

        </>
    )
}