import { useUser, UserButton } from '@clerk/clerk-react';
import { useState, useRef } from 'react';
import { Send, Upload, Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8787';

export default function Dashboard() {
  const { user } = useUser();
  const [prompt, setPrompt] = useState('');
  const [reply, setReply] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [uploadUrl, setUploadUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const askAI = async () => {
    if (!prompt.trim()) return;
    setAiLoading(true);
    setReply('');
    try {
      const res = await fetch(`${API_URL}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt }),
      });
      const data = await res.json() as { reply?: string; error?: string };
      setReply(data.reply ?? data.error ?? 'No response');
    } catch {
      setReply('Error: could not reach API');
    } finally {
      setAiLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', 'uploads');
      const res = await fetch(`${API_URL}/api/upload`, { method: 'POST', body: form });
      const data = await res.json() as { url?: string };
      setUploadUrl(data.url ?? '');
    } catch {
      setUploadUrl('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
        <span className="text-xl font-bold tracking-tight">⚡ Dashboard</span>
        <UserButton />
      </nav>

      <div className="max-w-2xl mx-auto p-6 space-y-5">
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <p className="text-sm text-gray-400">Signed in as</p>
          <p className="font-semibold">{user?.primaryEmailAddress?.emailAddress}</p>
        </div>

        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 space-y-3">
          <h2 className="font-semibold">AI Chat · OpenRouter</h2>
          <textarea
            className="w-full bg-gray-800 rounded-lg p-3 text-sm resize-none outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
            placeholder="Ask anything..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && e.metaKey) askAI(); }}
          />
          <button
            onClick={askAI}
            disabled={aiLoading || !prompt.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-50 transition text-sm font-medium"
          >
            {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            {aiLoading ? 'Thinking…' : 'Send'}
          </button>
          {reply && (
            <div className="bg-gray-800 rounded-lg p-3 text-sm text-gray-300 whitespace-pre-wrap">
              {reply}
            </div>
          )}
        </div>

        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 space-y-3">
          <h2 className="font-semibold">File Upload · R2</h2>
          <input ref={fileRef} type="file" className="hidden" onChange={handleUpload} />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 disabled:opacity-50 transition text-sm font-medium"
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {uploading ? 'Uploading…' : 'Choose File'}
          </button>
          {uploadUrl && (
            <a href={uploadUrl} target="_blank" rel="noreferrer" className="text-blue-400 text-sm break-all hover:underline">
              {uploadUrl}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
