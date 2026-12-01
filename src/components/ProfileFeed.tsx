import { TimelineFeed } from "@/components/TimelineFeed";
import type { Yweet } from "@/types/yweet";

type ProfileFeedProps = {
  initialYweets: Yweet[];
};

export function ProfileFeed({ initialYweets }: ProfileFeedProps) {
  return <TimelineFeed initialYweets={initialYweets} showPostForm={false} />;
}
