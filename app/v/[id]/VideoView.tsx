"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Comment = { id: string; seconds: number; body: string };
type Video = { title: string; path: string };

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function Page() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <VideoPage />
    </Suspense>
  );
}

function VideoPage() {
  const { id } = useParams<{ id: string }>();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [video, setVideo] = useState<Video | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");

  // runs when the page opens
  useEffect(() => {
    async function load() {
      const v = await supabase.from("videos").select().eq("id", id).single();
      if (v.error) return alert(v.error.message);
      setVideo(v.data);

      const c = await supabase.from("comments").select().eq("video_id", id).order("seconds");
      if (c.error) return alert(c.error.message);
      setComments(c.data);
    }
    load();
  }, [id]);

  async function addComment() {
    if (!videoRef.current || text.trim() === "") return;
    const { data, error } = await supabase
      .from("comments")
      .insert({ video_id: id, seconds: videoRef.current.currentTime, body: text })
      .select()
      .single();
    if (error) return alert(error.message);
    setComments((old) => [...old, data].sort((a, b) => a.seconds - b.seconds));
    setText("");
  }

    async function deleteComment(commentId: string) {
    const { data, error } = await supabase.from("comments").delete().eq("id", commentId).select();
    if (error) return alert(error.message);
    if (data.length === 0) return alert("You can only delete your own comments");
    setComments((old) => old.filter((c) => c.id !== commentId));
  }

  function jumpTo(seconds: number) {
    if (videoRef.current) videoRef.current.currentTime = seconds;
  }

  if (!video) return <p>Loading...</p>;
  const url = supabase.storage.from("videos").getPublicUrl(video.path).data.publicUrl;

  return (
    <main>
      <h1>{video.title}</h1>
      <button onClick={() => { navigator.clipboard.writeText(window.location.href); alert("Link copied"); }}>
        Copy link
      </button>
      <video ref={videoRef} src={url} controls style={{ width: "100%", maxWidth: 720 }} />
      <div>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a comment" />
        <button onClick={addComment}>Add comment</button>
      </div>
      <ul>
        {comments.map((c) => (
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