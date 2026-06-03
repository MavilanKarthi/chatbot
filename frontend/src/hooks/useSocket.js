import { useEffect, useRef, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

export const useSocket = (onMessageReceived) => {
  const { user } = useContext(AuthContext);
  const { addToast } = useContext(CartContext);
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.close();
      }
      setIsConnected(false);
      return;
    }

    const wsUrl = `ws://localhost:8000/ws/${user.id}`;
    const connect = () => {
      console.log("Connecting WebSocket to:", wsUrl);
      const ws = new WebSocket(wsUrl);
      socketRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connected");
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log("WebSocket message received:", data);
          
          if (data.type === 'ORDER_STATUS_UPDATED') {
            addToast(`Order #${data.order_id} is now: ${data.status.replace(/_/g, ' ').toUpperCase()}! 🚀`, 'info');
          }
          
          if (onMessageReceived) {
            onMessageReceived(data);
          }
        } catch (error) {
          console.error("Failed to parse socket payload:", error);
        }
      };

      ws.onclose = () => {
        console.log("WebSocket closed");
        setIsConnected(false);
        // Try to reconnect in 5 seconds
        setTimeout(() => {
          if (user) connect();
        }, 5000);
      };

      ws.onerror = (err) => {
        console.error("WebSocket error:", err);
        ws.close();
      };
    };

    connect();

    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [user, onMessageReceived]);

  const send = (data) => {
    if (socketRef.current && isConnected) {
      socketRef.current.send(JSON.stringify(data));
    } else {
      console.warn("WebSocket is not connected");
    }
  };

  return { isConnected, send };
};
