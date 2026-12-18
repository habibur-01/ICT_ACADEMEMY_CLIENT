import { useAdminMessages } from "../../hooks/admin/useAdminMessages";


export default function AdminMessagesPage() {
  const {
    data: messages = [],
    isLoading,
    isError,
    error,
  } = useAdminMessages();

  if (isLoading) {
    return <p className="p-6 text-gray-500">Loading messages...</p>;
  }

  if (isError) {
    return (
      <p className="p-6 text-red-500">
        {error?.message || "Failed to load messages."}
      </p>
    );
  }

  return (
    <section className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Messages</h1>
        <p className="text-sm text-gray-500">
          View messages submitted by users.
        </p>
      </div>

      <div className="mb-5 rounded-xl border bg-white p-5">
        <p className="text-sm text-gray-500">Total Messages</p>
        <h2 className="mt-1 text-3xl font-bold">{messages.length}</h2>
      </div>

      <div className="space-y-4">
        {messages.length > 0 ? (
          messages.map((message, index) => (
            <article
              key={message.id || message._id || index}
              className="rounded-xl border bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {message.name || "Unknown"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {message.phone || "No phone number"}
                  </p>
                </div>

                <span className="text-xs text-gray-400">
                  {message.at
                    ? new Date(message.at).toLocaleString()
                    : ""}
                </span>
              </div>

              <div className="mt-4 rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-700">
                {message.msg || "No message content."}
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-xl border bg-white px-5 py-10 text-center text-gray-500">
            No messages found.
          </div>
        )}
      </div>
    </section>
  );
}