import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "../firebase";

function ChatRoom() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [room, setRoom] = useState("General");

  useEffect(() => {
    if (!joined) return;

    const q = query(
      collection(db, "messages"),
      where("room", "==", room),
      orderBy("createdAt")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setMessages(data);
    });

    return () => unsubscribe();
  }, [room, joined]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    await addDoc(collection(db, "messages"), {
      text: message,
      username,
      room,
      createdAt: new Date(),
    });

    setMessage("");
  };

  if (!joined) {
    return (
      <div
        style={{
          maxWidth: "400px",
          margin: "100px auto",
          textAlign: "center",
        }}
      >
        <h1>React Firebase Chat 💬</h1>

        <input
          type="text"
          placeholder="Enter your name"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "20px",
          }}
        />

        <select
          value={room}
          onChange={(e) => setRoom(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "20px",
          }}
        >
          <option>General</option>
          <option>React</option>
          <option>Firebase</option>
          <option>JavaScript</option>
        </select>

        <button
          onClick={() => {
            if (username.trim()) setJoined(true);
          }}
          style={{
            padding: "10px 20px",
            cursor: "pointer",
          }}
        >
          Join Chat
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: "700px",
        margin: "40px auto",
        padding: "20px",
      }}
    >
      <h2>Room: {room}</h2>

      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "8px",
          height: "400px",
          overflowY: "auto",
          padding: "15px",
          background: "#f8f8f8",
          marginBottom: "20px",
        }}
      >
        {messages.map((msg) => (
          <p key={msg.id}>
            <strong>{msg.username || "Anonymous"}</strong>: {msg.text}
          </p>
        ))}
      </div>

      <div style={{ display: "flex", gap: "10px" }}>
        <input
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          style={{
            flex: 1,
            padding: "10px",
          }}
        />

        <button
          onClick={sendMessage}
          style={{
            padding: "10px 20px",
            cursor: "pointer",
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default ChatRoom;