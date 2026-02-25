import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate, useParams, Navigate } from "react-router-dom";
import toast from "react-hot-toast";
import ACTIONS from "../Action";
import { initSocket } from "../socket";
import Editor from "../components/Editor";
import Client from "../components/Client";

const EditorPage = () => {
  const socketRef = useRef(null);
  const codeRef = useRef("");
  const hasJoinedRef = useRef(false); // 🔥 prevents double join

  const location = useLocation();
  const navigate = useNavigate();
  const { roomId } = useParams();

  const [clients, setClients] = useState([]);
  const [output, setOutput] = useState("");

  useEffect(() => {
    if (hasJoinedRef.current) return; // 🔥 prevent StrictMode double run
    hasJoinedRef.current = true;

    const init = async () => {
      socketRef.current = await initSocket();

      const handleErrors = (err) => {
        console.log("Socket error:", err);
        toast.error("Socket connection failed");
        navigate("/");
      };

      socketRef.current.on("connect_error", handleErrors);
      socketRef.current.on("connect_failed", handleErrors);

      socketRef.current.emit(ACTIONS.JOIN, {
        roomId,
        username: location.state?.username,
      });

      socketRef.current.on(ACTIONS.JOINED, ({ clients, username }) => {
        if (username !== location.state?.username) {
          toast.success(`${username} joined`);
        }

        // 🔥 Remove duplicate users safely
        const uniqueClients = [];
        const map = new Map();

        clients.forEach((client) => {
          if (!map.has(client.socketId)) {
            map.set(client.socketId, true);
            uniqueClients.push(client);
          }
        });

        setClients(uniqueClients);
      });

      socketRef.current.on(ACTIONS.DISCONNECTED, ({ socketId, username }) => {
        toast(`${username} left`);
        setClients((prev) =>
          prev.filter((client) => client.socketId !== socketId)
        );
      });
    };

    init();

    return () => {
      if (socketRef.current) {
        socketRef.current.off(ACTIONS.JOINED);
        socketRef.current.off(ACTIONS.DISCONNECTED);
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [roomId, location.state, navigate]);

  // 🔥 Fixed Run Code Function
  const runCode = async () => {
    if (!codeRef.current || codeRef.current.trim() === "") {
      setOutput("No code to run.");
      return;
    }

    setOutput("Running...");

    try {
      const response = await fetch(
        "https://emkc.org/api/v2/piston/execute",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            language: "javascript",
            version: "18.15.0",
            files: [
              {
                content: codeRef.current,
              },
            ],
          }),
        }
      );

      const data = await response.json();

      if (data?.run?.stderr) {
        setOutput(data.run.stderr);
      } else {
        setOutput(data?.run?.output || "No output");
      }
    } catch (err) {
      console.error(err);
      setOutput("Execution failed. Check internet connection.");
    }
  };

  if (!location.state) return <Navigate to="/" />;

  return (
    <div className="mainWrap">
      {/* Sidebar */}
      <div className="aside">
        <h3>Connected</h3>

        <div className="clientsList">
          {clients.map((client) => (
            <Client
              key={client.socketId}
              username={client.username}
            />
          ))}
        </div>

        <button
          className="btn copyBtn"
          onClick={() => {
            navigator.clipboard.writeText(roomId);
            toast.success("Room ID Copied!");
          }}
        >
          Copy ROOM ID
        </button>

        <button
          className="btn leaveBtn"
          onClick={() => navigate("/")}
        >
          Leave
        </button>
      </div>

      {/* Editor Section */}
      <div className="editorWrap">
        <Editor
          socketRef={socketRef}
          roomId={roomId}
          onCodeChange={(code) => {
            codeRef.current = code;
          }}
        />

        {/* Run Code Section */}
        <div className="runSection">
          <button className="runBtn" onClick={runCode}>
            ▶ Run Code
          </button>

          <div className="outputBox">
            <pre>{output}</pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditorPage;