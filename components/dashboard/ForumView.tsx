"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Heart, MessageSquare, Plus, Send, X } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import type { ClientPost, PostFilter } from "@/lib/forum";
import { timeAgo } from "@/lib/time";

type Reply = {
  id: string;
  content: string;
  author: string;
  authorRole: string;
  authorInitial: string;
  createdAt: string;
};

const TABS: { key: PostFilter; label: string }[] = [
  { key: "all", label: "All Feed" },
  { key: "liked", label: "Liked" },
  { key: "replied", label: "My Responses" },
  { key: "saved", label: "Saved" },
];

function roleBadge(role: string) {
  const map: Record<string, string> = {
    ADMIN: "border-accent-2/40 bg-accent-2/10 text-accent-2",
    MENTOR: "border-accent/40 bg-accent/10 text-accent",
    TRADER: "border-line bg-white/[.04] text-muted",
  };
  return map[role] ?? map.TRADER;
}

export default function ForumView({ initialPosts }: { initialPosts: ClientPost[] }) {
  const { toast } = useToast();
  const [posts, setPosts] = useState(initialPosts);
  const [tab, setTab] = useState<PostFilter>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);

  const [expanded, setExpanded] = useState<string | null>(null);
  const [replies, setReplies] = useState<Record<string, Reply[]>>({});
  const [replyText, setReplyText] = useState("");

  const load = async (nextTab: PostFilter, q: string) => {
    setLoading(true);
    const res = await fetch(`/api/posts?filter=${nextTab}&q=${encodeURIComponent(q)}`);
    if (res.ok) setPosts((await res.json()).posts);
    setLoading(false);
  };

  const switchTab = (t: PostFilter) => {
    setTab(t);
    load(t, search);
  };

  const createPost = async () => {
    if (!title.trim() || !content.trim()) return toast("Add a title and content.");
    setPosting(true);
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content }),
    });
    setPosting(false);
    if (!res.ok) return toast("Could not post.");
    const { post } = await res.json();
    setPosts((p) => [post, ...p]);
    setTitle("");
    setContent("");
    setModalOpen(false);
    toast("Discussion posted.");
  };

  const toggleLike = async (post: ClientPost) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? { ...p, likedByMe: !p.likedByMe, likeCount: p.likeCount + (p.likedByMe ? -1 : 1) }
          : p
      )
    );
    const res = await fetch(`/api/posts/${post.id}/like`, { method: "POST" });
    if (res.ok) {
      const { liked, likeCount } = await res.json();
      setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, likedByMe: liked, likeCount } : p)));
    }
  };

  const toggleSave = async (post: ClientPost) => {
    setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, savedByMe: !p.savedByMe } : p)));
    const res = await fetch(`/api/posts/${post.id}/save`, { method: "POST" });
    if (res.ok) {
      const { saved } = await res.json();
      setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, savedByMe: saved } : p)));
      toast(saved ? "Saved to your intel." : "Removed from saved.");
    }
  };

  const toggleReplies = async (postId: string) => {
    if (expanded === postId) {
      setExpanded(null);
      return;
    }
    setExpanded(postId);
    setReplyText("");
    if (!replies[postId]) {
      const res = await fetch(`/api/posts/${postId}/replies`);
      if (res.ok) {
        const data = await res.json();
        setReplies((r) => ({ ...r, [postId]: data.replies }));
      }
    }
  };

  const sendReply = async (postId: string) => {
    if (!replyText.trim()) return;
    const res = await fetch(`/api/posts/${postId}/replies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: replyText }),
    });
    if (!res.ok) return toast("Could not reply.");
    const { reply } = await res.json();
    setReplies((r) => ({ ...r, [postId]: [...(r[postId] ?? []), reply] }));
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, replyCount: p.replyCount + 1 } : p)));
    setReplyText("");
  };

  return (
    <div className="p-5 lg:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Community Terminal</h1>
          <p className="mt-1 text-sm text-muted">Exchange intelligence with traders worldwide.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex h-10 items-center gap-1.5 rounded-ctl bg-accent px-4 text-sm font-medium text-white hover:brightness-110"
        >
          <Plus className="size-4" /> Start Discussion
        </button>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1 rounded-ctl border border-line bg-panel p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => switchTab(t.key)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === t.key ? "bg-accent text-white" : "text-muted hover:text-text"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load(tab, search)}
          placeholder="Search discussions…"
          className="h-9 flex-1 rounded-ctl border border-line bg-surface px-3 text-sm text-text outline-none placeholder:text-muted/60 focus:border-accent/50"
        />
      </div>

      <div className="mt-5 space-y-3">
        {loading ? (
          <p className="py-10 text-center text-sm text-muted">Loading…</p>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-card panel-terminal py-16 text-center">
            <MessageSquare className="size-7 text-muted" />
            <p className="text-sm text-muted">
              {tab === "all"
                ? "Community silence. Be the first to transmit intelligence."
                : "Nothing here yet under this filter."}
            </p>
          </div>
        ) : (
          posts.map((post) => (
            <article key={post.id} className="rounded-card panel-terminal p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-2 font-display text-sm font-bold text-white">
                  {post.authorInitial}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-text">{post.author}</span>
                    <span className={`rounded-full border px-1.5 py-0.5 text-[9px] font-semibold tracking-wide uppercase ${roleBadge(post.authorRole)}`}>
                      {post.authorRole}
                    </span>
                    <span className="font-mono text-[11px] text-muted">{timeAgo(post.createdAt)}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-semibold">{post.title}</h3>
                  <p className="mt-1 text-sm whitespace-pre-wrap text-muted">{post.content}</p>

                  <div className="mt-3 flex items-center gap-1">
                    <ActionBtn
                      active={post.likedByMe}
                      onClick={() => toggleLike(post)}
                      icon={<Heart className={`size-4 ${post.likedByMe ? "fill-current" : ""}`} />}
                      label={String(post.likeCount)}
                      activeClass="text-down"
                    />
                    <ActionBtn
                      active={expanded === post.id}
                      onClick={() => toggleReplies(post.id)}
                      icon={<MessageSquare className="size-4" />}
                      label={String(post.replyCount)}
                      activeClass="text-accent"
                    />
                    <ActionBtn
                      active={post.savedByMe}
                      onClick={() => toggleSave(post)}
                      icon={<Bookmark className={`size-4 ${post.savedByMe ? "fill-current" : ""}`} />}
                      label="Save"
                      activeClass="text-accent"
                    />
                  </div>

                  <AnimatePresence>
                    {expanded === post.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 space-y-3 border-t border-line pt-4">
                          {(replies[post.id] ?? []).map((r) => (
                            <div key={r.id} className="flex gap-2.5">
                              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface text-xs font-bold text-muted">
                                {r.authorInitial}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold">{r.author}</span>
                                  <span className="font-mono text-[10px] text-muted">{timeAgo(r.createdAt)}</span>
                                </div>
                                <p className="text-sm whitespace-pre-wrap text-muted">{r.content}</p>
                              </div>
                            </div>
                          ))}
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              onKeyDown={(e) => e.key === "Enter" && sendReply(post.id)}
                              placeholder="Transmit a response…"
                              className="h-9 flex-1 rounded-ctl border border-line bg-surface px-3 text-sm text-text outline-none placeholder:text-muted/60 focus:border-accent/50"
                            />
                            <button
                              type="button"
                              onClick={() => sendReply(post.id)}
                              aria-label="Send reply"
                              className="flex size-9 items-center justify-center rounded-ctl bg-accent text-white hover:brightness-110"
                            >
                              <Send className="size-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {/* new discussion modal */}
      <AnimatePresence>
        {modalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              className="fixed top-1/2 left-1/2 z-50 w-[min(34rem,94vw)] -translate-x-1/2 -translate-y-1/2 rounded-card border border-line bg-panel p-5"
              role="dialog"
              aria-modal="true"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">New Discussion</h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close"
                  className="flex size-8 items-center justify-center rounded-ctl text-muted hover:bg-white/[.06] hover:text-text"
                >
                  <X className="size-4" />
                </button>
              </div>
              <label className="mb-1 block text-[11px] font-semibold tracking-wide text-muted uppercase">
                Topic Title
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. EURUSD liquidity sweep setup"
                className="mb-4 w-full rounded-ctl border border-line bg-surface px-3 py-2 text-sm text-text outline-none focus:border-accent/60"
              />
              <label className="mb-1 block text-[11px] font-semibold tracking-wide text-muted uppercase">
                Discussion Content
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                placeholder="Share your analysis, question or idea…"
                className="w-full resize-none rounded-ctl border border-line bg-surface px-3 py-2 text-sm text-text outline-none focus:border-accent/60"
              />
              <div className="mt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 rounded-ctl border border-line px-4 text-sm hover:bg-white/[.04]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={createPost}
                  disabled={posting}
                  className="h-10 rounded-ctl bg-accent px-5 text-sm font-medium text-white hover:brightness-110 disabled:opacity-60"
                >
                  {posting ? "Posting…" : "Post Discussion"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function ActionBtn({
  active,
  onClick,
  icon,
  label,
  activeClass,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  activeClass: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-ctl px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-white/[.05] ${
        active ? activeClass : "text-muted"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
