import Link from "next/link";
import { image_attachments } from "@/types/yweet";
import type { Yweet } from "@types/yweet";

type YweetCardProps = {
  username: string;
  content: string;
  /** 未指定または空のときはデフォルトアバターを表示 */
  avatarUrl?: string;
  image_attachments?: Yweet["image_attachments"];
  onDelete?: () => void;
};

/**
 * Yweet 1件分のカード（見た目用）
 * 削除ボタンは 07 で追加する
 */
export function YweetCard({
  username,
  content,
  avatarUrl,
  onDelete,
  image_attachments,
}: YweetCardProps) {
  const src =
    avatarUrl && avatarUrl.length > 0 ? avatarUrl : "/avatar-default.svg";

  return (
    <article className="border-b border-gray-200 bg-white px-4 py-3">
      <div className="flex gap-3">
        <img
          src={src}
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <Link
            href={`/users/${encodeURIComponent(username)}`}
            className="font-bold text-gray-900 hover:underline"
          >
            @{username}
          </Link>
          <p className="mt-1 whitespace-pre-wrap break-words text-gray-800">
            {content}
          </p>
          {onDelete && (
            <button
              type="button"
              className="shrink-0 text-sm text-red-500 hover:text-red-600"
              onClick={onDelete}
            >
              削除
            </button>
          )}
          {image_attachments.map((image) => (
            <img
              key={image.id}
              src={image.url}
              alt={image.description || "投稿に添付された写真"}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
