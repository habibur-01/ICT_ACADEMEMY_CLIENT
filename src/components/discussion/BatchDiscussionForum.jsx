import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  FileText,
  Layers,
  Loader2,
  MessageSquare,
  MessagesSquare,
  Paperclip,
  Radio,
  Reply,
  Send,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  useBatchDiscussions,
  useDiscussionBatches,
} from "../../hooks/useDiscussions";
import { FormInput, SelectField } from "../ui";
import { confirmAction, errorToast } from "../../utils/alert";

function readAttachment(file, onDone) {
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    errorToast("File size must be under 2 MB.");
    return;
  }
  const reader = new FileReader();
  reader.onloadend = () => {
    onDone({ name: file.name, data: reader.result });
  };
  reader.readAsDataURL(file);
}

function initialsOf(name) {
  return (
    String(name || "U")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "U"
  );
}

export default function BatchDiscussionForum({ scope = "student" }) {
  const { user } = useAuth();
  const batchesQuery = useDiscussionBatches(scope);
  const batches = Array.isArray(batchesQuery.data) ? batchesQuery.data : [];

  const [selectedBatchId, setSelectedBatchId] = useState("");
  useEffect(() => {
    if (!selectedBatchId && batches.length > 0) {
      setSelectedBatchId(String(batches[0].id));
    }
  }, [batches, selectedBatchId]);

  const activeBatch = useMemo(
    () => batches.find((b) => String(b.id) === String(selectedBatchId)) || null,
    [batches, selectedBatchId],
  );

  const { postsQuery, createPost, deletePost } = useBatchDiscussions(
    scope,
    selectedBatchId,
  );
  const posts = Array.isArray(postsQuery.data) ? postsQuery.data : [];
  const totalReplies = useMemo(
    () => posts.reduce((sum, p) => sum + (p.replies?.length || 0), 0),
    [posts],
  );

  // Main post composer
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState(null);
  const fileRef = useRef(null);

  // Inline reply state
  const [replyTargetId, setReplyTargetId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyFile, setReplyFile] = useState(null);
  const replyFileRef = useRef(null);

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!selectedBatchId) return;
    if (!message.trim() && !attachment) {
      errorToast("Write a message or attach a file.");
      return;
    }
    createPost.mutate(
      {
        message: message.trim() || null,
        attachment_name: attachment?.name || null,
        attachment_data: attachment?.data || null,
      },
      {
        onSuccess: () => {
          setMessage("");
          setAttachment(null);
          if (fileRef.current) fileRef.current.value = "";
        },
      },
    );
  };

  const handleSendReply = (e, parentId) => {
    e.preventDefault();
    if (!replyText.trim() && !replyFile) {
      errorToast("Write a reply or attach a file.");
      return;
    }
    createPost.mutate(
      {
        parent_id: parentId,
        message: replyText.trim() || null,
        attachment_name: replyFile?.name || null,
        attachment_data: replyFile?.data || null,
      },
      {
        onSuccess: () => {
          setReplyTargetId(null);
          setReplyText("");
          setReplyFile(null);
          if (replyFileRef.current) replyFileRef.current.value = "";
        },
      },
    );
  };

  const handleDelete = async (postId) => {
    const res = await confirmAction({
      title: "Delete message?",
      text: "This message will be permanently removed from the batch forum.",
      confirmButtonText: "Delete",
    });
    if (res.isConfirmed) {
      deletePost.mutate(postId);
    }
  };

  const canDelete = (post) =>
    ["admin", "teacher"].includes(user?.role) ||
    String(post.user_id) === String(user?.id);

  const roleBadge = (role) => {
    if (role === "admin")
      return "bg-purple-500/15 text-purple-600 dark:text-purple-300";
    if (role === "teacher")
      return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300";
    return "bg-slate-500/10 text-slate-600 dark:text-slate-300";
  };

  if (batchesQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 py-16 text-sm text-[var(--mu)]">
        <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
        Loading batch discussions…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Gradient Hero Cover */}
      <section className="relative rounded-2xl bg-gradient-to-br from-[#0B1026] via-[#1B2559] to-[#312E81] p-6 sm:p-8 text-white shadow-sm">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-indigo-400/20 blur-2xl" />
          <div className="absolute -bottom-14 left-1/3 h-40 w-40 rounded-full bg-[#EE3B2B]/20 blur-2xl" />
        </div>

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-100 backdrop-blur-xs">
              <Radio className="h-3 w-3 text-red-400" />
              Live Batch Community
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Batch Discussion Forum
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/85 leading-relaxed">
              Collaborate with your batchmates and instructors — request lesson materials, share notes or code files, and get your doubts answered.
            </p>
          </div>

          {batches.length > 0 && (
            <div className="w-full lg:w-80 shrink-0 rounded-xl bg-white/10 p-3 backdrop-blur-xs border border-white/15">
              <SelectField
                label="Active Live Batch"
                labelClassName="text-[11px] font-semibold uppercase tracking-wide text-white!"
                searchable
                searchPlaceholder="Search batch..."
                value={selectedBatchId}
                onChange={setSelectedBatchId}
                buttonClassName="bg-white! text-slate-900! border-0"
                options={batches.map((b) => ({
                  value: String(b.id),
                  label: `${b.name} — ${b.course?.title || `Course #${b.course_id}`}`,
                }))}
              />
            </div>
          )}
        </div>
      </section>

      {batches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-12 text-center">
          <Layers className="mx-auto mb-2 h-8 w-8 text-[var(--mu)]" />
          <p className="text-sm font-semibold text-[var(--tx)]">
            No live course batches available
          </p>
          <p className="mt-1 text-xs text-[var(--mu)]">
            {scope === "teacher"
              ? "Create a live course and batch to start batch discussions."
              : "Enroll in a live class course to access the batch discussion forum."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
          {/* Left 2 Columns: Composer & Threads */}
          <div className="space-y-5 lg:col-span-2">
            {/* Composer */}
            <form
              onSubmit={handleCreatePost}
              className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 shadow-xs space-y-3.5"
            >
              <div className="flex items-start gap-3">
                <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-bold text-white">
                  {initialsOf(user?.name || user?.email)}
                </div>
                <div className="min-w-0 flex-1">
                  <FormInput
                    as="textarea"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask for lesson materials, share a question, or post an update to this batch..."
                    className="bg-[var(--bg)]/60"
                  />
                </div>
              </div>

              <input
                ref={fileRef}
                type="file"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  readAttachment(file, setAttachment);
                }}
              />

              {attachment && (
                <div className="flex items-center justify-between rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 px-3.5 py-2 text-xs">
                  <span className="flex items-center gap-2 font-medium text-[var(--tx)] truncate">
                    <FileText size={14} className="text-indigo-600 shrink-0" />
                    {attachment.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAttachment(null);
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--bd)] bg-[var(--bg)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:border-indigo-400 transition-colors"
                >
                  <Paperclip size={14} />
                  Attach File (Max 2MB)
                </button>

                <button
                  type="submit"
                  disabled={createPost.isPending}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition-colors"
                >
                  <Send size={14} />
                  {createPost.isPending ? "Posting..." : "Post to Batch"}
                </button>
              </div>
            </form>

            {/* Threads */}
            {postsQuery.isLoading ? (
              <div className="flex items-center gap-2 py-10 text-sm text-[var(--mu)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
                Loading discussions…
              </div>
            ) : posts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-12 text-center">
                <MessagesSquare className="mx-auto mb-2.5 h-9 w-9 text-indigo-400" />
                <p className="text-sm font-bold text-[var(--tx)]">
                  No discussions in this batch yet
                </p>
                <p className="mt-1 text-xs text-[var(--mu)]">
                  Start the conversation above by asking a question or sharing study files!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {posts.map((post) => (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 shadow-xs space-y-3.5 transition-shadow hover:shadow-md"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-bold text-indigo-600 dark:text-indigo-300">
                          {initialsOf(post.author?.name)}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[var(--tx)]">
                              {post.author?.name || "User"}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${roleBadge(
                                post.author?.role,
                              )}`}
                            >
                              {post.author?.role === "teacher"
                                ? "Instructor"
                                : post.author?.role || "student"}
                            </span>
                          </div>
                          <span className="text-[11px] text-[var(--mu)]">
                            {new Date(post.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--mu)]">
                          <MessageSquare size={12} />
                          {post.replies?.length || 0}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setReplyTargetId(
                              replyTargetId === post.id ? null : post.id,
                            );
                            setReplyText("");
                            setReplyFile(null);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--bd)] px-2.5 py-1 text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bg)]"
                        >
                          <Reply size={13} />
                          Reply
                        </button>
                        {canDelete(post) && (
                          <button
                            type="button"
                            onClick={() => handleDelete(post.id)}
                            className="rounded-lg p-1.5 text-[var(--mu)] hover:bg-red-50 hover:text-red-600"
                            title="Delete message"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                    {post.message && (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap text-[var(--tx)]">
                        {post.message}
                      </p>
                    )}

                    {post.attachment_data && (
                      <div className="space-y-2">
                        {post.attachment_data.startsWith("data:image/") && (
                          <img
                            src={post.attachment_data}
                            alt={post.attachment_name || "Attachment"}
                            className="max-h-64 rounded-xl border border-[var(--bd)] object-contain"
                          />
                        )}
                        <a
                          href={post.attachment_data}
                          download={post.attachment_name || "attachment"}
                          className="inline-flex items-center gap-2 rounded-xl border border-[var(--bd)] bg-[var(--bg)] px-3.5 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline"
                        >
                          <Download size={14} />
                          {post.attachment_name || "Download Attachment"}
                        </a>
                      </div>
                    )}

                    {/* Replies */}
                    {post.replies?.length > 0 && (
                      <div className="mt-3 space-y-2.5 border-l-2 border-indigo-200 dark:border-indigo-800 pl-4">
                        {post.replies.map((reply) => (
                          <div
                            key={reply.id}
                            className="rounded-xl bg-[var(--bg)]/80 p-3.5 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-[10px] font-bold text-indigo-600 dark:text-indigo-300">
                                  {initialsOf(reply.author?.name)}
                                </div>
                                <span className="text-xs font-bold text-[var(--tx)]">
                                  {reply.author?.name || "User"}
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${roleBadge(
                                    reply.author?.role,
                                  )}`}
                                >
                                  {reply.author?.role === "teacher"
                                    ? "Instructor"
                                    : reply.author?.role || "student"}
                                </span>
                                <span className="text-[11px] text-[var(--mu)]">
                                  {new Date(reply.created_at).toLocaleString()}
                                </span>
                              </div>
                              {canDelete(reply) && (
                                <button
                                  type="button"
                                  onClick={() => handleDelete(reply.id)}
                                  className="rounded p-1 text-[var(--mu)] hover:text-red-600"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </div>

                            {reply.message && (
                              <p className="text-xs leading-relaxed whitespace-pre-wrap text-[var(--tx)]">
                                {reply.message}
                              </p>
                            )}

                            {reply.attachment_data && (
                              <a
                                href={reply.attachment_data}
                                download={reply.attachment_name || "material"}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline"
                              >
                                <Download size={13} />
                                {reply.attachment_name || "Download Material"}
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Inline Reply Form */}
                    {replyTargetId === post.id && (
                      <form
                        onSubmit={(e) => handleSendReply(e, post.id)}
                        className="mt-3 space-y-2 rounded-xl border border-[var(--bd)] bg-[var(--bg)]/60 p-3.5"
                      >
                        <FormInput
                          as="textarea"
                          rows={2}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write a reply or share requested material..."
                        />
                        <input
                          ref={replyFileRef}
                          type="file"
                          hidden
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            readAttachment(file, setReplyFile);
                          }}
                        />
                        {replyFile && (
                          <div className="flex items-center justify-between rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-2.5 py-1.5 text-xs">
                            <span>{replyFile.name}</span>
                            <button
                              type="button"
                              onClick={() => setReplyFile(null)}
                              className="text-red-500"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => replyFileRef.current?.click()}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--mu)] hover:text-indigo-600"
                          >
                            <Paperclip size={13} />
                            Attach File
                          </button>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setReplyTargetId(null)}
                              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--mu)]"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={createPost.isPending}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                            >
                              <Send size={12} />
                              Reply
                            </button>
                          </div>
                        </div>
                      </form>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Right Sidebar: Batch Summary & Tips */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                  <Users size={18} />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-bold text-[var(--tx)]">
                    {activeBatch?.name || "Live Batch"}
                  </h2>
                  <p className="truncate text-xs text-[var(--mu)]">
                    {activeBatch?.course?.title}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-[var(--bg)] p-3">
                  <p className="text-[11px] text-[var(--mu)]">Discussions</p>
                  <p className="mt-0.5 text-xl font-extrabold text-[var(--tx)] tabular-nums">
                    {posts.length}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--bg)] p-3">
                  <p className="text-[11px] text-[var(--mu)]">Replies</p>
                  <p className="mt-0.5 text-xl font-extrabold text-[var(--tx)] tabular-nums">
                    {totalReplies}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-2.5">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[var(--tx)]">
                <Sparkles size={14} className="text-indigo-500" />
                Forum Tips
              </h3>
              <ul className="space-y-2 text-xs text-[var(--mu)] leading-relaxed">
                <li>• Request lecture slides, PDFs, or starter code directly from your batch instructor.</li>
                <li>• Attach screenshots or files up to 2 MB when asking technical questions.</li>
                <li>• Use threaded replies so classmates can follow answers easily.</li>
              </ul>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
