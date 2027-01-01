"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function upload() {
    if (!file || title.trim() === "") return alert("Add a title and a video");
    setBusy(true);

    // 1. put the file in storage
    const path = `${crypto.randomUUID()}.mp4`;
    const stored = await supabase.storage.from("videos").upload(path, file);
    if (stored.error) {
      setBusy(false);
      return alert(stored.error.message);
    }

    // 2. save a row about it
    const { data, error } = await supabase
      .from("videos")
      .insert({ title, path })
      .select()
      .single();
    if (error) {
      setBusy(false);
      return alert(error.message);
    }

    router.push(`/v/${data.id}`);
  }

  return (
    <main>
      <h1>Upload a video</h1>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
      <input type="file" accept="video/mp4" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <button onClick={upload} disabled={busy}>
        {busy ? "Uploading..." : "Upload"}
      </button>
    </main>
  );
}