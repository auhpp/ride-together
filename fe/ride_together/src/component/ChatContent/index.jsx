import { Button, CircularProgress, Fab, Grid, TextField, Typography } from "@mui/material";
import MessageItem from "../MessageItem";
import style from "./ChatContent.module.css";
import classNames from "classnames/bind";
import React, { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import { createConversation, findConversationId, getMessages, updateConversation } from "../../services/conversationService";
import InboxIcon from '@mui/icons-material/Inbox';
import { useLocation } from "react-router-dom";
import GroupAvatars from "../GroupAvatars";
import CloseIcon from '@mui/icons-material/Close';
import LongMenu from "../LongMenu";
import StringForm from "../StringForm";
import ModalWarningDelete from "../ModalWarningDelete";
import ChatUserRecipient from "../ChatUserRecipient";
import ChatUserProfile from "../ChatUserProfile";
import useStompClient from "../../hooks/useStompClient";
import InfiniteScroll from "react-infinite-scroll-component";
import KeyboardDoubleArrowDownIcon from '@mui/icons-material/KeyboardDoubleArrowDown';
import { formatDate, formatDay } from "../../utils/formatDate";
const cn = classNames.bind(style)

export default function ChatContent({
    userReceive, setUserReceive, setIsUpdate
}) {
    const [messageRequest, setMessageRequest] = useState("");
    const { token, user } = useContext(AuthContext);
    const [messages, setMessages] = useState([])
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
    const { client, connected } = useStompClient(token);
    const [totalMessage, setTotalMessage] = useState()
    const [currentPage, setCurrentPage] = useState(0)
    const [highlightedMessageId, setHighlightedMessageId] = useState(null);
    const [highlightKey, setHighlightKey] = useState(0);
    const [notiNewMessage, setNotiNewMessage] = useState(false);
    const [isAtBottom, setIsAtBottom] = useState(true);
    const scrollableDivRef = useRef(null);
    const [lastMessageId, setLastMessageId] = useState(null);
    const [newMessageCount, setNewMessageCount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [lastScrollTop, setLastScrollTop] = useState(0);
    const [isInitialLoad, setIsInitialLoad] = useState(true);
    const [prevScrollHeight, setPrevScrollHeight] = useState(0);

    const messageRefs = useRef({});
    //Handle show warning modal
    const handleShowModal = () => {
        setOpenWarningModal(true)
    }

    //Handle show change name form
    const handleShowFormChangeName = () => {
        setOpenChangeNameForm(true)
    }

    // Handle scroll to bottom
    const handleClickScrollToBottom = () => {
        if (scrollableDivRef.current) {
            scrollableDivRef.current.scrollTop = scrollableDivRef.current.scrollHeight;
            setNotiNewMessage(false);
            setNewMessageCount(0);
            setIsAtBottom(true);
        }
    };

    useEffect(
        () => {
            if (conversation) {
                setNameGroup(conversation.name)
            }
        }, [conversation]
    )

    // Check if user is at bottom of chat
    const handleScroll = () => {
        if (scrollableDivRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = scrollableDivRef.current;
            const isBottom = scrollTop + clientHeight >= scrollHeight - 10;
            setIsAtBottom(isBottom);

            // If user scrolls to bottom, hide notification
            if (isBottom) {
                setNotiNewMessage(false);
                setNewMessageCount(0);
            }

            // Check if user is scrolling up and near top
            const isAtTop = scrollTop <= 50;
            if (isAtTop && hasMore && !isLoading) {
                if (scrollableDivRef.current) {
                    setPrevScrollHeight(scrollableDivRef.current.scrollHeight);
                }
                fetchMessages();
            }

            setLastScrollTop(scrollTop);
        }
    };

    // Check if user is at bottom more accurately
    const checkIfAtBottom = () => {
        if (scrollableDivRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = scrollableDivRef.current;
            return scrollTop + clientHeight >= scrollHeight - 10;
        }
        return true;
    };

    // Check if user is at top for loading old messages
    // const checkIfAtTop = () => {
    //     if (scrollableDivRef.current) {
    //         const { scrollTop } = scrollableDivRef.current;
    //         return scrollTop <= 50; // Tăng threshold để dễ trigger hơn
    //     }
    //     return false;
    // };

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

    //Fetch messages
    const fetchMessages = async () => {
        const searchParams = new URLSearchParams(window.location.search);
        const urlConversationId = Number(searchParams.get("conversation") || 0);
        if (!urlConversationId || isLoading) {
            return;
        }
        setIsLoading(true);
        try {
            const data = await getMessages({
                id: urlConversationId,
                page: currentPage + 1,
                size: 10,
            });
            if (data.code === 200) {
                setCurrentPage(currentPage + 1);
                if (currentPage === 0) {
                    setMessages(data.result.data);
                } else {
                    setMessages(prev => [...prev, ...data.result.data]);
                }
                setTotalMessage(data.result.totalElements);
            }
        } catch (error) {
            console.error("Error getting messages:", error);
        } finally {
            setIsLoading(false);
        }
    };

    //Get user receive message, set conversation type, set user conversations and fetch messages of this conversation
    useEffect(
        () => {
            if (conversation) {
                if (conversation.type == "PRIVATE") {
                    var userConversation = ""
                    conversation.userConversations?.forEach(element => {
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
            fetchMessages();
        }, [conversation]
    )

    // Scroll to bottom when conversation loads initially
    useEffect(() => {
        if (messages.length > 0 && conversation && !isLoading && isInitialLoad) {
            setTimeout(() => {
                if (scrollableDivRef.current) {
                    scrollableDivRef.current.scrollTop = scrollableDivRef.current.scrollHeight;
                }
            }, 300);
            setIsInitialLoad(false);
        }
    }, [conversation, messages.length, isLoading, isInitialLoad]);

    useEffect(
        () => {
            handleCreateConversation()
        }, [userReceive]
    )


    // Call seenMessage and auto scroll
    useEffect(() => {
        if (
            client &&
            connected &&
            messages.length > 0
        ) {
            const unseenMessageIds = messages
                .filter(msg => !msg.seen && msg.senderId !== user.id)
                .map(msg => msg.id);

            if (unseenMessageIds.length > 0) {
                client.publish({
                    destination: "/app/seenMessage",
                    body: JSON.stringify({ messageId: unseenMessageIds }),
                });
            }
        }

        // Auto scroll to bottom when new message arrives and user is at bottom
        if (messages.length > 0 && checkIfAtBottom()) {
            setTimeout(() => {
                if (scrollableDivRef.current) {
                    scrollableDivRef.current.scrollTop = scrollableDivRef.current.scrollHeight;
                }
            }, 100);
        }
    }, [messages]);

    // Auto scroll to bottom on initial load
    useEffect(() => {
        if (messages.length > 0 && scrollableDivRef.current && !isLoading && isInitialLoad) {
            setTimeout(() => {
                scrollableDivRef.current.scrollTop = scrollableDivRef.current.scrollHeight;
            }, 200);
        }
    }, [messages.length, isLoading, isInitialLoad]);

    // Auto scroll to bottom when new messages arrive 
    useEffect(() => {
        if (messages.length > 0 && scrollableDivRef.current && isAtBottom && !isLoading && !isInitialLoad) {
            setTimeout(() => {
                scrollableDivRef.current.scrollTop = scrollableDivRef.current.scrollHeight;
            }, 100);
        }
    }, [messages.length, isAtBottom, isLoading, isInitialLoad]);

    //subrice to receive messages in real-time
    useEffect(() => {
        if (client && connected && conversation?.id) {
            const subscription = client.subscribe(
                `/topic/conversation/${conversation.id}`,
                (message) => {
                    const newMessage = JSON.parse(message.body);

                    // Check if this is a new message from other user (not from current user)
                    if (newMessage.senderId !== user.id) {
                        // Check if user is not at bottom using real-time check
                        const isCurrentlyAtBottom = checkIfAtBottom();
                        if (!isCurrentlyAtBottom) {
                            setNotiNewMessage(true);
                            setNewMessageCount(prev => prev + 1);
                        }

                        // Update last message ID for tracking
                        setLastMessageId(newMessage.id);
                    }

                    setMessages(prev => [newMessage, ...prev]);

                    if (client && connected && newMessage.senderId !== user.id) {
                        client.publish({
                            destination: "/app/seenMessage",
                            body: JSON.stringify({ messageId: [newMessage.id] }),
                        });
                    }
                }
            );

            return () => subscription.unsubscribe();
        }
    }, [conversation?.id, connected]);


    // Subscribe seen message
    useEffect(() => {
        if (client && connected) {
            const subscription = client.subscribe('/user/queue/seenMessage', (message) => {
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
        }
    }, [connected]);

    //hadle send message
    function sendMessage() {
        if (client && connected && conversation) {
            client.publish({
                destination: "/app/sendMessage",
                body: JSON.stringify({
                    content: messageRequest, conversationId: conversation.id,
                    replyMessageId: replyMessage ? replyMessage.id : ""
                })
            });
            setMessageRequest("");
            setNotiNewMessage(false);
            setNewMessageCount(0);
            setIsAtBottom(true);
        } else {
            console.error("WebSocket chưa kết nối");
        }
    }

    const [hasMore, setHasMore] = useState(false);
    useEffect(
        () => {
            const newHasMore = messages.length < totalMessage;
            console.log('hasMore calculation:', { messagesLength: messages.length, totalMessage, newHasMore });
            setHasMore(newHasMore);
        }, [messages, totalMessage]
    )

    // Debug InfiniteScroll props
    useEffect(() => {
        console.log('InfiniteScroll props:', {
            dataLength: messages.length,
            hasMore: hasMore && messages.length < totalMessage,
            totalMessage,
            conversationId
        });
    }, [messages.length, hasMore, totalMessage, conversationId]);

    //reset messages và currentPage when change conversationId
    useEffect(() => {
        setMessages([]);
        setCurrentPage(0);
        setNotiNewMessage(false);
        setIsAtBottom(true);
        setNewMessageCount(0);
        setLastMessageId(null);
        setHasMore(false);
        setIsLoading(false);
        setLastScrollTop(0);
        setIsInitialLoad(true);
        setPrevScrollHeight(0);
    }, [conversationId]);

    // Auto hide notification when user scrolls to bottom
    useEffect(() => {
        if (isAtBottom && notiNewMessage) {
            setNotiNewMessage(false);
            setNewMessageCount(0);
        }
    }, [isAtBottom, notiNewMessage]);

    useEffect(() => {
        if (prevScrollHeight && scrollableDivRef.current) {
            const newScrollHeight = scrollableDivRef.current.scrollHeight;
            scrollableDivRef.current.scrollTop = newScrollHeight - prevScrollHeight;
            setPrevScrollHeight(0);
        }
    }, [messages]);

    //lastSeenMessageId: id of the last message
    const lastSeenMessageId = (() => {
        if (!messages || !user) return null;
        for (let i = messages.length - 1; i >= 0; i--) {
            const msg = messages[i];
            if (
                msg.senderUser?.id === user.id &&
                msg.messageRecipients?.some(r => r.seen)
            ) {
                return msg.id;
            }
        }
        return null;
    })();

    const scrollToMessage = (messageId) => {
        const ref = messageRefs.current[messageId];
        if (ref && ref.current) {
            ref.current.scrollIntoView({ behavior: "smooth", block: "center" });
            setHighlightedMessageId(null);
            setTimeout(() => {
                setHighlightedMessageId(messageId);
                setHighlightKey(prev => prev + 1);
            }, 0);
        }
    };

    useEffect(() => {
        if (messages) {
            messages.forEach(msg => {
                if (!messageRefs.current[msg.id]) {
                    messageRefs.current[msg.id] = React.createRef();
                }
            });
        }
    }, [messages]);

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
                                                        <ChatUserRecipient
                                                            userReceive={userReceive}
                                                            conversation={conversation}
                                                        />
                                                }

                                            </Grid>
                                        </Grid>
                                        <Grid container justifyContent={"end"} item size={1} spacing={1}>
                                            {
                                                conversation.type == "PUBLIC" && user.id ==
                                                conversation.userConversations.find(
                                                    item => item.role == "ADMIN"
                                                ).user.id
                                                && conversation.status != "INACTIVE" &&
                                                <Grid item>
                                                    <LongMenu
                                                        options={options}
                                                    />
                                                </Grid>
                                            }
                                        </Grid>
                                    </Grid>
                                </Grid >
                                <Grid size={12} container className={cn("content-body")}>
                                    <div
                                        id="scrollableDiv"
                                        ref={scrollableDivRef}
                                        onScroll={handleScroll}
                                        className={cn("bg-body-tertiary", "p-3", "scrollableDiv")}
                                        style={{
                                            height: "calc(100vh - 178px)",
                                            overflowY: "auto",
                                            padding: "16px",
                                            width: "100%"
                                        }}
                                    >
                                        <InfiniteScroll
                                            key={conversation?.id}
                                            dataLength={messages.length}
                                            next={fetchMessages}
                                            hasMore={hasMore}
                                            loader={<div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
                                                <CircularProgress color="success" size="3rem" />
                                            </div>}
                                            endMessage={
                                                <Grid item size={12} container justifyContent={"center"}
                                                    padding="16px" marginTop={2}>
                                                    {
                                                        isPublic ?
                                                            <GroupAvatars
                                                                name={conversation.name}
                                                                users={users}
                                                            />
                                                            :
                                                            <ChatUserProfile
                                                                userReceive={userReceive} />
                                                    }
                                                </Grid>
                                            }
                                            style={{ display: "flex", flexDirection: "column-reverse", overflow: "visible" }}
                                            scrollableTarget="scrollableDiv"
                                            inverse={true}
                                        >

                                            {
                                                messages && messages.map(
                                                    (it, index) => (
                                                        <>


                                                            {
                                                                it?.senderUser.id != user?.id ?
                                                                    <Grid container
                                                                        alignItems={"center"}
                                                                        size={12}
                                                                        spacing={1}
                                                                        marginBlock={1}
                                                                    >
                                                                        <MessageItem
                                                                            scrollToMessage={scrollToMessage}
                                                                            userSender={it?.senderUser}
                                                                            message={it}
                                                                            setReplyMessage={setReplyMessage}
                                                                            showSeenDefault={it.id === lastSeenMessageId}
                                                                            ref={messageRefs.current[it.id]}
                                                                            highlight={it.id === highlightedMessageId}
                                                                            highlightKey={highlightKey}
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
                                                                            scrollToMessage={scrollToMessage}
                                                                            size={messages.length}
                                                                            index={index}
                                                                            message={it}
                                                                            isSend={true}
                                                                            ref={messageRefs.current[it.id]}
                                                                            highlight={it.id === highlightedMessageId}
                                                                            highlightKey={highlightKey}
                                                                        />
                                                                    </Grid>
                                                            }
                                                            {
                                                                (((it?.createdAt && formatDate(it?.createdAt))
                                                                    != (messages[index + 1]?.createdAt && formatDate(messages[index + 1]?.createdAt)))) &&
                                                                <div className={cn("date")}>
                                                                    {formatDay(it.createdAt)}
                                                                </div>
                                                            }
                                                        </>

                                                    )
                                                )
                                            }

                                        </InfiniteScroll>
                                    </div>
                                    {notiNewMessage && !checkIfAtBottom() && (
                                        <div style={{ position: 'relative' }}>
                                            <Fab
                                                onClick={handleClickScrollToBottom}
                                                className={cn("fab")}
                                                variant="extended"
                                                size="small"
                                                color="primary"
                                            >
                                                <KeyboardDoubleArrowDownIcon sx={{ mr: 1 }} />
                                                {newMessageCount > 1 ? `${newMessageCount} tin nhắn mới` : 'Có tin nhắn mới'}
                                            </Fab>
                                            {newMessageCount > 1 && (
                                                <div style={{
                                                    position: 'absolute',
                                                    top: '-8px',
                                                    right: '-8px',
                                                    backgroundColor: '#f44336',
                                                    color: 'white',
                                                    borderRadius: '50%',
                                                    width: '20px',
                                                    height: '20px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '12px',
                                                    fontWeight: 'bold'
                                                }}>
                                                    {newMessageCount}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </Grid>

                                <Grid size={12} container className={cn("content-footer")}>
                                    {
                                        conversation?.status == "ACTIVE" ?
                                            <Grid item size={12} container
                                                alignItems={"flex-end"}
                                                spacing={1}
                                                padding=" 0 16px 14px 16px "
                                                className={cn("input-send")}
                                            >
                                                <Grid item size={11}>
                                                    {
                                                        replyMessage &&
                                                        <div className={cn("reply-message")}>
                                                            <div className={cn("content")}>
                                                                <span className={cn("title-reply")}>Đang trả lời: </span>
                                                                <Typography
                                                                    style={{ fontSize: "14px" }}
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
                                                        onClick={sendMessage}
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
                                    placeholder={"Tên nhóm"}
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