import { useState } from "react";

function AITest() {
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);

  const testAI = async () => {
    try {
      setLoading(true);
      setReply("");

      const response = await fetch("/api/ai-test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: "Suggest 3 beautiful places to visit in Kerala.",
        }),
      });

      const rawResponse = await response.text();

      let data;

      try {
        data = JSON.parse(rawResponse);
      } catch {
        throw new Error(
          `Server returned an invalid response (${response.status}). Check Vercel terminal logs.`,
        );
      }

      if (!response.ok) {
        throw new Error(data.error || "AI request failed");
      }

      setReply(data.reply || "Gemini returned an empty response.");
    } catch (error) {
      console.error("AI Test Error:", error);
      setReply(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <button
        onClick={testAI}
        disabled={loading}
        className="rounded-lg bg-blue-600 px-5 py-3 text-white disabled:opacity-50"
      >
        {loading ? "Generating..." : "Test AI"}
      </button>

      {reply && <div className="mt-5 rounded-lg bg-gray-100 p-4">{reply}</div>}
    </div>
  );
}

export default AITest;
