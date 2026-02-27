import React, { useState, useRef } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  const roomRef = useRef(null);

  const [roomId, setRoomId] = useState("");
  const [username, setUsername] = useState("");

  const createNewRoom = (e) => {
    e.preventDefault();
    const id = Math.floor(1000 + Math.random() * 9000);
    setRoomId(id);
    toast.success("Created a new room");
  };

  const joinRoom = () => {
    if (!roomId || !username) {
      toast.error("ROOM ID & username is required");
      return;
    }

    navigate(`/editor/${roomId}`, {
      state: {
        username,
      },
    });
  };

  const handleInputEnter = (e) => {
    if (e.code === "Enter") {
      joinRoom();
    }
  };

  return (
    <div
      id="bg"
      className="flex flex-col items-center justify-center min-h-screen bg-background"
    >
      <div className="max-w-md w-full space-y-4">
        <div className="text-center">
          <h1 className="text-white text-4xl font-bold text-foreground">
            Welcome To CodeSyncX
          </h1>

          <p className="text-white text-muted-foreground">
            Create or enter room Id and name to get started coding together.
          </p>
        </div>

        <div className="space-y-2">
          <input
            id="standard-basic"
            onChange={(e) => setRoomId(e.target.value)}
            value={roomId}
            onKeyUp={handleInputEnter}
            ref={roomRef}
            className="flex h-10 rounded-md border border-input bg-white px-3 py-2 text-sm 
            ring-offset-background placeholder:text-muted-foreground 
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 
            focus-visible:ring-offset-2 disabled:cursor-not-allowed 
            disabled:opacity-50 w-full"
            placeholder="Enter Room Id"
            type="text"
          />

          <input
            onChange={(e) => setUsername(e.target.value)}
            value={username}
            onKeyUp={handleInputEnter}
            className="flex h-10 rounded-md border border-input bg-white px-3 py-2 text-sm 
            ring-offset-background placeholder:text-muted-foreground 
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 
            focus-visible:ring-offset-2 disabled:cursor-not-allowed 
            disabled:opacity-50 w-full"
            placeholder="Enter Your Name"
            type="text"
          />
        </div>

        <div className="flex justify-between gap-2">
          <button
            id="btn"
            onClick={joinRoom}
            className="bg-white inline-flex items-center justify-center whitespace-nowrap 
            rounded-md text-sm font-medium transition-colors 
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 
            focus-visible:ring-offset-2 disabled:pointer-events-none 
            disabled:opacity-50 hover:bg-primary/90 h-10 px-4 py-2 flex-1"
            type="submit"
          >
            Join Room
          </button>

          <button
            id="btn"
            onClick={createNewRoom}
            className="text-white inline-flex items-center justify-center whitespace-nowrap 
            rounded-md text-sm font-medium transition-colors 
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 
            focus-visible:ring-offset-2 disabled:pointer-events-none 
            disabled:opacity-50 border border-input bg-background 
            hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 flex-1"
          >
            Make Room
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;