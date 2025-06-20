import { List, ListItem, ListItemButton } from "@mui/material";
import MessageUserRecipient from "../MessageUserRecipitent";
import { useContext, useEffect, useRef, useState } from "react";
import { getConversations } from "../../services/conversationService";
import { AuthContext } from "../../context/AuthContext";
import { Client } from "@stomp/stompjs";

export default function ChatUserRecipientList({
    setUserReceive, isUpdate, setIsUpdate
}) {
    const [conversations, setConversations] = useState([]);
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
    }, [isUpdate]);

    return (
        <>
            <List>
                {
                    conversations && conversations.map(
                        it => (
                            <>
                                {
                                    // it.userConversations.find(
                                    //     a => a.chatted == true
                                    // ) &&
                                    <ListItem
                                        disablePadding>
                                        <ListItemButton>
                                            <MessageUserRecipient
                                                setUserReceive={setUserReceive}
                                                conversation={it}
                                                showMessage={true}
                                                isUpdate={isUpdate}
                                                setIsUpdate={setIsUpdate}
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