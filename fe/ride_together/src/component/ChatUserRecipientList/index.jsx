import { List, ListItem, ListItemButton } from "@mui/material";
import { useContext, useEffect, useRef, useState } from "react";
import { getConversations } from "../../services/conversationService";
import { AuthContext } from "../../context/AuthContext";
import useStompClient from "../../hooks/useStompClient";
import MessageRecipient from "../MessageRecipient";

export default function ChatUserRecipientList() {
    const [conversations, setConversations] = useState([]);
    const { token, user } = useContext(AuthContext);
    const { client, connected } = useStompClient(token);

    //Handle subscribe new message channel
    useEffect(() => {
        console.log("conect OK")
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
                console.log("res = ", greeting)
            });

            return () => sub.unsubscribe();
        }
    }, [connected, user]);

    //Handle fetch conversations
    async function fetchConversations() {
        const data = await getConversations({
            page: 1,
            size: 100
        });
        if (data.code === 200) {
            setConversations(data.result.data);
        }
    }

    useEffect(() => {
        fetchConversations();
    }, []);

    return (
        <>

            <List>
                {
                    conversations && conversations.map(
                        it => (
                            <>
                                {
                                    <ListItem
                                        disablePadding>
                                        <ListItemButton>
                                            <MessageRecipient
                                                conversation={it}

                                            />
                                        </ListItemButton>
                                    </ListItem>
                                }
                            </>
                        )
                    )
                }
            </List>
        </>
    )
}