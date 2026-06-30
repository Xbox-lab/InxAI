"use client";

import { useState, useRef, useEffect } from "react";

export default function Home() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = {
      role: "user",
      text: message,
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();

      const aiMessage = {
        role: "ai",
        text: data.reply || data.error,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "⚠️ Gemini quota reached. Please try again later.",
        },
      ]);
    }

    setLoading(false);
  };

  const newChat = () => {
    setMessage("");
    setMessages([]);
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.start();

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setMessage(transcript);
    };
  };

  return (
    <main className="w-full max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-1">
        Inx AI Chat
      </h1>
      <p className="mb-4">By Aadhavan Pandey</p>

      <div className="border rounded p-4 h-[500px] overflow-y-auto mb-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`mb-3 p-3 rounded ${
              msg.role === "user"
                ? "bg-blue-100 text-right"
                : "bg-gray-100"
            }`}
          >
            <strong>
              {msg.role === "user" ? "You" : "AI"}:
            </strong>{" "}
            {msg.text}
          </div>
        ))}

        {loading && (
          <div className="bg-gray-100 p-3 rounded">
            AI is typing...
          </div>
        )}

        <div ref={chatEndRef}></div>
      </div>

      <textarea
        className="border w-full p-3 rounded"
        rows="3"
        placeholder="Ask anything..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
          }
        }}
      />

      <div className="flex flex-wrap gap-3 mt-4">
        <button
          onClick={sendMessage}
          disabled={loading}
          className="bg-black text-white px-4 py-2 rounded"
        >
          Send
        </button>

        <button
          onClick={newChat}
          className="bg-black text-white px-4 py-2 rounded"
        >
          New Chat
        </button>

        <button
          onClick={startListening}
          className="bg-black text-white px-4 py-2 rounded"
        >
          🎤 Dictate
        </button>
      </div>
    </main>
  );
}