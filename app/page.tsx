"use client";
import { useRef, useState } from "react";

type Comment = { id: string; seconds: number; body: string };

// turns 67.4 into "1:07"
function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null); // handle on the video
  const [comments, setComments] = useState<Comment[]>([]); // all comments
  const [text, setText] = useState(""); // what's in the text box

  function addComment() {
    if (!videoRef.current || text.trim() === "") return;
    const newComment = {
      id: crypto.randomUUID(),
      seconds: videoRef.current.currentTime,
      body: text,
    };
    setComments([...comments, newComment]); // old list plus the new one
    setText(""); // empty the box
  }

  function jumpTo(seconds: number) {
    if (videoRef.current) videoRef.current.currentTime = seconds;
  }

  function deleteComment(id: string) {
    setComments(comments.filter((c) => c.id !== id)); // keep all but this one
  }

  const sorted = [...comments].sort((a, b) => a.seconds - b.seconds);

  return (
    <main>
      <video ref={videoRef} src="/test.mp4" controls width={720} />
      <div>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a comment"
        />
        <button onClick={addComment}>Add comment</button>
      </div>
      <ul>
        {sorted.map((c) => (
          <li key={c.id}>
            <button onClick={() => jumpTo(c.seconds)}>{formatTime(c.seconds)}</button>
            {" "}{c.body}{" "}
            <button onClick={() => deleteComment(c.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}