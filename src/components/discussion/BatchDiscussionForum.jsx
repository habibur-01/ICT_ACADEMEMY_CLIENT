import { useEffect, useRef, useState } from "react";
import {
  Download,
  FileText,
  Layers,
  Loader2,
  MessagesSquare,
  Paperclip,
  Reply,
  Send,
  Trash2,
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

  const { postsQuery, createPost, deletePost } = useBatchDiscussions(
    scope,
    selectedBatchId
  );
  const posts = Array.isArray(postsQuery.data) ? postsQuery.data : [];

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
      }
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
      }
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
    if (role === "admin") return "bg-purple-100 text-purple-700";
    if (role === "teacher") return "bg-emerald-100 text-emerald-700";
    return "bg-slate-100 text-slate-600";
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
      {/* Header & Batch Selector */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            Batch Discussion Forum
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Ask for lesson materials, share notes or files, and collaborate with
            your batchmates and instructors.
          </p>
        </div>

        {batches.length > 0 && (
          <SelectField
            label="Select Batch"
            labelClassName="text-xs font-semibold text-[var(--mu)]"
            searchable
            searchPlaceholder="Search batch..."
            value={selectedBatchId}
            onChange={setSelectedBatchId}
            className="min-w-[260px]"
            options={batches.map((b) => ({
              value: String(b.id),
              label: `${b.name} — ${b.course?.title || `Course #${b.course_id}`}`,
            }))}
          />
        )}
      </div>

      {batches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-12 text-center">
          <Layers className="mx-auto mb-2 h-8 w-8 text-[var(--mu)]" />
          <p className="text-sm font-semibold text-[var(--tx)]">
            No batches available yet
          </p>
          <p className="mt-1 text-xs text-[var(--mu)]">
            {scope === "teacher"
              ? "Create a batch under Courses → Batches to start batch discussions."
              : "Enroll in a course with an active batch to join the discussion forum."}
          </p>
        </div>
      ) : (
        <>
          {/* New Message / File Composer */}
          <form
            onSubmit={handleCreatePost}
            className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-3"
          >
            <FormInput
              as="textarea"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask for lesson materials, share a question, or post an update to this batch..."
            />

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
              <div className="flex items-center justify-between rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs">
                <span className="flex items-center gap-2 font-medium text-[var(--tx)]">
                  <FileText size={14} className="text-indigo-600" />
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

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:border-indigo-400"
              >
                <Paperclip size={14} />
                Attach File (Max 2MB)
              </button>

              <button
                type="submit"
                disabled={createPost.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <Send size={14} />
                {createPost.isPending ? "Posting..." : "Post Message"}
              </button>
            </div>
          </form>

          {/* Threads */}
          {postsQuery.isLoading ? (
            <div className="flex items-center gap-2 py-10 text-sm text-[var(--mu)]">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
              Loading messages…
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
              <MessagesSquare className="mx-auto mb-2 h-8 w-8 text-[var(--mu)]" />
              <p className="text-sm font-semibold text-[var(--tx)]">
                No messages in this batch yet
              </p>
              <p className="mt-1 text-xs text-[var(--mu)]">
                Start the conversation by asking a question or sharing materials!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[var(--tx)]">
                        {post.author?.name || "User"}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${roleBadge(
                          post.author?.role
                        )}`}
                      >
                        {post.author?.role === "teacher"
                          ? "Instructor"
                          : post.author?.role || "student"}
                      </span>
                      <span className="text-xs text-[var(--mu)]">
                        {new Date(post.created_at).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReplyTargetId(
                            replyTargetId === post.id ? null : post.id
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
                    <a
                      href={post.attachment_data}
                      download={post.attachment_name || "attachment"}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      <Download size={14} />
                      {post.attachment_name || "Download Attachment"}
                    </a>
                  )}

                  {/* Replies */}
                  {post.replies?.length > 0 && (
                    <div className="mt-3 space-y-2.5 border-l-2 border-indigo-200 pl-4">
                      {post.replies.map((reply) => (
                        <div
                          key={reply.id}
                          className="rounded-xl bg-[var(--bg)]/70 p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[var(--tx)]">
                                {reply.author?.name || "User"}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${roleBadge(
                                  reply.author?.role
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
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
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
                      className="mt-3 space-y-2 rounded-xl border border-[var(--bd)] bg-[var(--bg)]/60 p-3"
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
                        <div className="flex items-center justify-between rounded border border-[var(--bd)] bg-[var(--cd)] px-2.5 py-1.5 text-xs">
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
        </>
      )}
    </div>
  );
}
