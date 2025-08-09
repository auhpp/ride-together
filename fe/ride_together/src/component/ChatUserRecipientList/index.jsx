import { CircularProgress, List, ListItem, ListItemButton } from "@mui/material";
import { useContext, useEffect, useRef, useState } from "react";
import { getConversations } from "../../services/conversationService";
import { AuthContext } from "../../context/AuthContext";
import useStompClient from "../../hooks/useStompClient";
import MessageRecipient from "../MessageRecipient";
import InfiniteScroll from "react-infinite-scroll-component";
import style from "./ChatUserRecipientList.module.css"
import classNames from "classnames/bind";
import { useLocation } from "react-router-dom";
const cn = classNames.bind(style)

export default function ChatUserRecipientList() {
    const [conversations, setConversations] = useState([]);
    const { token, user } = useContext(AuthContext);
    const { client, connected } = useStompClient(token);
    const [totalConversation, setTotalConversation] = useState()
    const [currentPage, setCurrentPage] = useState(0)
    const location = useLocation()
    const searchParams = new URLSearchParams(location.search);
    const conversationId = Number(searchParams.get("conversation") || 0);

    //Handle subscribe new message channel
    useEffect(() => {
        if (client && connected && user) {
            const sub = client.subscribe('/topic/newMessage/' + user.email, (greeting) => {
                const newMessage = JSON.parse(greeting.body);
                setConversations(prev => {
                    var found = prev.find(a => a.id == newMessage.conversation.id)
                    if (found) {
                        return prev
                    }
                    else {
                        return [newMessage.conversation, ...prev]
                    }
                })
            });

        }
    }, [connected, user]);

    //Handle fetch conversations
    async function fetchConversations(page) {
        var data = "";
        if (page == 0) {
            data = await getConversations({
                page: page + 1,
                size: 8
            });
        }
        else {
            data = await getConversations({
                page: currentPage + 1,
                size: 8
            });
        }
        if (data.code === 200) {
            if (page == 0) {
                setConversations(data.result.data);
                setCurrentPage(page + 1)
            }
            else {
                setConversations(prev => [...prev, ...data.result.data]);
                setCurrentPage(currentPage + 1)
            }
            setTotalConversation(data.result.totalElements)
        }
    }

    useEffect(
        () => {
            fetchConversations()
        }, []
    )

    return (
        <>
            <div
                id="scrollableDiv"
                style={{
                    height: "calc(100vh - 120px)",
                    overflowY: "auto",
                    display: "flex",
                    flexDirection: "column",
                    // padding: "16px",
                    width: "100%"
                }}
                className={cn("bg-body-tertiary p-3", "scrollableDiv")} >
                <InfiniteScroll
                    dataLength={conversations.length}
                    next={fetchConversations}
                    hasMore={conversations.length < totalConversation}
                    loader={<div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
                        <CircularProgress color="success" size="3rem" />
                    </div>}
                    style={{ display: "flex", flexDirection: "column", overflow: "visible" }}
                    scrollableTarget="scrollableDiv"
                >

                    {
                        conversations && conversations.map(
                            it => (
                                <>
                                    {
                                        <ListItem
                                            disablePadding
                                            style={it.id === conversationId ? { backgroundColor: "var(--white-bg)" } : {}}
                                        >
                                            <ListItemButton>
                                                <MessageRecipient
                                                    conversation={it}
                                                    refetchConversation={() => fetchConversations(0)}
                                                />
                                            </ListItemButton>
                                        </ListItem>
                                    }
                                </>
                            )
                        )
                    }

                </InfiniteScroll>
            </div >
        </>
    )
}