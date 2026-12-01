// src/components/PostYweetForm.tsx

"use client";

import { Button } from "@/components/Button";
import { Textarea } from "@/components/Textarea";
import type { Yweet } from "@/types/yweet";
import { useState } from "react";
import { useAuth } from "@/auth/AuthProvider";

type PostYweetFormProps = {
  /** 投稿に成功したとき、作成された Yweet を親に渡す */
  onPosted: (yweet: Yweet) => void;
};

/**
 * POST, GETする際の送るデータ
 */
type ImageUploadResponse = {
  image_id: number;
  image_url: string;
};

/**
 * 写真を受け取ってIDを返す
 */
async function imagePost(file: File): Promise<number> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/v1/images`,

    {
      method: "POST",
      body: formData,
    },
  );

  const uploaded: ImageUploadResponse = await response.json();
  return uploaded.image_id;
}

export function PostYweetForm({ onPosted }: PostYweetFormProps) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const { getAuthenticationHeader } = useAuth();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // ページリロードを防ぐ

    if (isSubmitting) return;

    if (content.trim() === "") {
      setError("本文を入力してください");
      return;
    }

    const authentication = getAuthenticationHeader();
    if (!authentication) {
      setError("投稿するにはログインが必要です");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const images = photo
        ? [{ image_id: await imagePost(photo), description: "" }]
        : [];

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/v1/yweets`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authentication: authentication,
          },
          body: JSON.stringify({
            yweet: content,
            images,
          }),
        },
      );

      if (!res.ok) {
        setError("投稿に失敗しました");
        return;
      }

      const created = (await res.json()) as Yweet;
      onPosted(created);
      setContent("");
    } catch {
      setError("投稿結果を確認できませんでした。一覧を確認してください");
    } finally {
      // 成功・失敗どちらでも送信中フラグを戻す
      setIsSubmitting(false);
    }
  };

  return (
    <form
      className="flex flex-col gap-3 border-b border-gray-200 px-4 py-3"
      onSubmit={handleSubmit}
    >
      <Textarea
        name="yweet"
        placeholder="いまどうしてる？"
        value={content}
        onChange={(event) => setContent(event.target.value)}
      />
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <input
        type="file"
        accept="image/*"
        // value="添付する写真"
        aria-label="添付する写真"
        onChange={(event) => setPhoto(event.currentTarget.files?.[0] ?? null)}
      />
      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "投稿中…" : "投稿する"}
        </Button>
      </div>
    </form>
  );
}
