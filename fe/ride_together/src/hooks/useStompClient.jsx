import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';

export default function useStompClient(token) {
    const clientRef = useRef(null);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        const client = new Client({
            brokerURL: 'ws://localhost:8080/ws',
            connectHeaders: {
                Authorization: `Bearer ${token}`,
            },
            reconnectDelay: 5000,
            onConnect: () => {
                console.log('Connected to WebSocket');
                setConnected(true);
            },
            onDisconnect: () => {
                console.log('Disconnected');
                setConnected(false);
            },
            onWebSocketError: (error) => console.error('WebSocket error', error),
            onStompError: (frame) => console.error('Broker error:', frame.headers['message']),
        });

        clientRef.current = client;
        client.activate();

        return () => {
            client.deactivate();
        };
    }, [token]);

    return {
        client: clientRef.current,
        connected,
    };
}
