'use client';

import { useState } from 'react';
import { Download, Loader2, Code2, FileCode, Terminal } from 'lucide-react';

type ScriptType = 'bash' | 'python' | 'javascript' | 'powershell';

export default function Home() {
  const [description, setDescription] = useState('');
  const [scriptType, setScriptType] = useState<ScriptType>('bash');
  const [generatedScript, setGeneratedScript] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateScript = async () => {
    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }

    setLoading(true);
    setError('');
    setGeneratedScript('');

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description,
          scriptType,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate script');
      }

      const data = await response.json();
      setGeneratedScript(data.script);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const downloadScript = () => {
    const extensions: Record<ScriptType, string> = {
      bash: 'sh',
      python: 'py',
      javascript: 'js',
      powershell: 'ps1',
    };

    const blob = new Blob([generatedScript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `script.${extensions[scriptType]}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedScript);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Terminal className="w-12 h-12 text-purple-400" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Script Generator Agent
          </h1>
          <p className="text-gray-300 text-lg">
            Describe what you need, and AI will generate the perfect script
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-800 rounded-lg p-6 shadow-2xl border border-gray-700">
            <h2 className="text-2xl font-semibold mb-4 flex items-center">
              <Code2 className="w-6 h-6 mr-2 text-purple-400" />
              Input
            </h2>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2 text-gray-300">
                Script Type
              </label>
              <select
                value={scriptType}
                onChange={(e) => setScriptType(e.target.value as ScriptType)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="bash">Bash</option>
                <option value="python">Python</option>
                <option value="javascript">JavaScript (Node.js)</option>
                <option value="powershell">PowerShell</option>
              </select>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium mb-2 text-gray-300">
                Script Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Example: Create a script that backs up all files in a directory to a zip archive with timestamp"
                className="w-full h-40 bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              />
            </div>

            <button
              onClick={generateScript}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FileCode className="w-5 h-5 mr-2" />
                  Generate Script
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 bg-red-900/50 border border-red-500 text-red-200 rounded-lg p-3">
                {error}
              </div>
            )}
          </div>

          <div className="bg-gray-800 rounded-lg p-6 shadow-2xl border border-gray-700">
            <h2 className="text-2xl font-semibold mb-4 flex items-center justify-between">
              <span className="flex items-center">
                <Terminal className="w-6 h-6 mr-2 text-green-400" />
                Generated Script
              </span>
              {generatedScript && (
                <div className="flex gap-2">
                  <button
                    onClick={copyToClipboard}
                    className="bg-gray-700 hover:bg-gray-600 text-white text-sm py-2 px-3 rounded transition-colors"
                  >
                    Copy
                  </button>
                  <button
                    onClick={downloadScript}
                    className="bg-purple-600 hover:bg-purple-700 text-white text-sm py-2 px-3 rounded flex items-center transition-colors"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </button>
                </div>
              )}
            </h2>

            <div className="bg-gray-900 rounded-lg p-4 h-[400px] overflow-auto border border-gray-700">
              {generatedScript ? (
                <pre className="text-green-400 text-sm font-mono whitespace-pre-wrap">
                  {generatedScript}
                </pre>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-500">
                  Your generated script will appear here
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
            <h3 className="font-semibold mb-2 text-purple-400">🚀 Fast Generation</h3>
            <p className="text-gray-400 text-sm">
              Get production-ready scripts in seconds using advanced AI
            </p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
            <h3 className="font-semibold mb-2 text-pink-400">🛠️ Multiple Languages</h3>
            <p className="text-gray-400 text-sm">
              Support for Bash, Python, JavaScript, and PowerShell
            </p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
            <h3 className="font-semibold mb-2 text-blue-400">💡 Smart & Safe</h3>
            <p className="text-gray-400 text-sm">
              AI-generated scripts with best practices and error handling
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
