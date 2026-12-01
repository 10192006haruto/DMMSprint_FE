// src/components/TimelineFeed.tsx

"use client";

import { useAuth } from "@/auth/AuthProvider";
import { PostYweetForm } from "@/components/PostYweetForm";
import { YweetCard } from "@/components/YweetCard";
import type { Yweet } from "@/types/yweet";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type TimelineFeedProps = {
  initialYweets: Yweet[];
  showPostForm?: boolean;
};

export function TimelineFeed({
  initialYweets,
  showPostForm = true,
}: TimelineFeedProps) {
  const { user, getAuthenticationHeader } = useAuth();
  const isLoggedIn = !!user;
  const [yweets, setYweets] = useState<Yweet[]>(initialYweets);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const isOpen = deletingId !== null;
  const [isDone, setIsDone] = useState(false);
  console.log("isOpen", isOpen, "deletingId", deletingId);

  function handleDeleteClick(id: number) {
    setIsDone(false);
    setDeletingId(id);
  }

  function handleCancel() {
    setDeletingId(null);
    setIsDone(false);
  }

  async function handleConfirm() {
    if (deletingId == null) return;

    const authentication = getAuthenticationHeader();
    if (!authentication) {
      setDeletingId(null);
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/v1/yweets/${deletingId}`,
        {
          method: "DELETE",
          headers: {
            Authentication: authentication,
          },
        },
      );

      if (!res.ok) {
        throw new Error("削除に失敗しました");
      }

      setYweets((prev) => prev.filter((yweet) => yweet.id !== deletingId));
      setIsDone(true);
    } catch {
      setDeletingId(null);
      setIsDone(false);
    }
  }

  function handlePosted(created: Yweet) {
    setYweets((prev) => [created, ...prev]);
    // state への追加は手順 6 で実装する
  }

  return (
    <>
      {/* ログイン中だけ、一覧の上に投稿フォームを表示する */}
      {showPostForm && isLoggedIn && <PostYweetForm onPosted={handlePosted} />}

      {yweets.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-gray-500">
          まだ Yweet がありません
        </p>
      ) : (
        yweets.map((yweet) => {
          const isOwn = user?.username === yweet.user.username;

          return (
            <YweetCard
              key={yweet.id}
              username={yweet.user.username}
              content={yweet.content}
              avatarUrl={yweet.user.avatar}
              image_attachments={yweet.image_attachments}
              onDelete={isOwn ? () => handleDeleteClick(yweet.id) : undefined}
            />
          );
        })
      )}

      <ConfirmDialog
        isOpen={isOpen}
        message={isDone ? "削除しました" : "この Yweet を削除しますか？"}
        showConfirm={!isDone}
        cancelLabel={isDone ? "閉じる" : "キャンセル"}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </>
  );
}
