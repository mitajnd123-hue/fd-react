'use client';

import { useState } from 'react';
import { encryptPayload } from '@/utils/encryption';
import { decryptPayload } from '@/utils/decryptPayload';
import Input from '@/themes/nifty/components/ui-element/Input';
import Button from '@/themes/nifty/components/ui-element/Button';

const EXAMPLES: { label: string; type: 'encrypt' | 'decrypt'; value: string }[] = [
  {
    label: 'Login credentials (JSON → encrypt)',
    type: 'encrypt',
    value: JSON.stringify({ username: '0002', password: 'NuWave@123' }, null, 2),
  },
  {
    label: 'User profile (JSON → encrypt)',
    type: 'encrypt',
    value: JSON.stringify({ id: 101, name: 'John Doe', email: 'john@example.com', role: 'admin' }, null, 2),
  },
  {
    label: 'Plain text string (text → encrypt)',
    type: 'encrypt',
    value: 'Hello, World!',
  },
  {
    label: 'Encrypted payload (base64 → decrypt)',
    type: 'decrypt',
    value: 'SM79OJdF+9KkFCIVK9aeT53cdprQvgZtgo0f1huy/vLwoqKft32AkPzLrYBOWBk9',
  },
];

export default function EncryptDecryptTool() {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [error, setError] = useState('');

  const handleEncrypt = () => {
    setError('');
    if (!inputText.trim()) {
      setError('Please enter a string to encrypt.');
      setOutputText('');
      return;
    }
    try {
      let dataToEncrypt: unknown;
      try {
        dataToEncrypt = JSON.parse(inputText);
      } catch {
        dataToEncrypt = inputText;
      }
      const encrypted = encryptPayload(dataToEncrypt);
      setOutputText(encrypted);
    } catch {
      setError('Encryption failed. Please try again.');
      setOutputText('');
    }
  };

  const handleDecrypt = () => {
    setError('');
    if (!inputText.trim()) {
      setError('Please enter an encrypted string to decrypt.');
      setOutputText('');
      return;
    }
    try {
      const decrypted = decryptPayload<string>(inputText);
      setOutputText(typeof decrypted === 'string' ? decrypted : JSON.stringify(decrypted));
    } catch {
      setError('Decryption failed. Make sure the input is a valid encrypted string.');
      setOutputText('');
    }
  };

  const handleCopy = () => {
    if (outputText) {
      navigator.clipboard.writeText(outputText);
    }
  };

  const handleClear = () => {
    setInputText('');
    setOutputText('');
    setError('');
  };

  const handleExample = (example: (typeof EXAMPLES)[number]) => {
    setError('');
    setInputText(example.value);
    try {
      if (example.type === 'encrypt') {
        let dataToEncrypt: unknown;
        try {
          dataToEncrypt = JSON.parse(example.value);
        } catch {
          dataToEncrypt = example.value;
        }
        setOutputText(encryptPayload(dataToEncrypt));
      } else {
        const decrypted = decryptPayload(example.value);
        setOutputText(typeof decrypted === 'string' ? decrypted : JSON.stringify(decrypted, null, 2));
      }
    } catch {
      setError('Could not process the example.');
      setOutputText('');
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h5 className="card-title mb-0">Encrypt / Decrypt Tool</h5>
      </div>
      <div className="card-body">
        {/* Examples */}
        <div className="mb-3">
          <label className="form-label fw-semibold d-block mb-2">
            <i className="demo-psi-light-bulb me-1 text-warning" />
            Examples — click to load &amp; run
          </label>
          <div className="d-flex flex-column gap-2">
            {EXAMPLES.map((ex) => (
              <div
                key={ex.label}
                className={`border rounded p-2 ${ex.type === 'encrypt' ? 'border-primary' : 'border-warning'}`}
                style={{ cursor: 'pointer' }}
                onClick={() => handleExample(ex)}
              >
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span className={`badge ${ex.type === 'encrypt' ? 'bg-primary' : 'bg-warning text-dark'}`}>
                    <i className={`me-1 ${ex.type === 'encrypt' ? 'demo-psi-lock-user' : 'demo-psi-unlocked'}`} />
                    {ex.type === 'encrypt' ? 'Encrypt' : 'Decrypt'}
                  </span>
                  <span className="small fw-semibold">{ex.label}</span>
                </div>
                <pre className="mb-0 small text-muted font-monospace bg-light rounded px-2 py-1" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                  {ex.value}
                </pre>
              </div>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="mb-3">
          <label className="form-label fw-semibold">Input</label>
          <textarea
            className="form-control font-monospace"
            rows={4}
            placeholder="Enter plain text to encrypt, or an encrypted string to decrypt…"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
        </div>

        {/* Action buttons */}
        <div className="d-flex gap-2 mb-3">
          <Button
            className="btn btn-primary"
            onClick={handleEncrypt}
            disabled={!inputText.trim()}
          >
            <i className="demo-psi-lock-user me-1" />
            Encrypt
          </Button>
          <Button
            className="btn btn-warning"
            onClick={handleDecrypt}
            disabled={!inputText.trim()}
          >
            <i className="demo-psi-unlocked me-1" />
            Decrypt
          </Button>
          <Button
            className="btn btn-outline-secondary ms-auto"
            onClick={handleClear}
          >
            Clear
          </Button>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger py-2 mb-3" role="alert">
            {error}
          </div>
        )}

        {/* Output */}
        <div className="mb-0">
          <div className="d-flex align-items-center justify-content-between mb-1">
            <label className="form-label fw-semibold mb-0">Output</label>
            {outputText && (
              <Button
                className="btn btn-sm btn-outline-secondary"
                onClick={handleCopy}
                title="Copy to clipboard"
              >
                <i className="demo-psi-file-copy me-1" />
                Copy
              </Button>
            )}
          </div>
          <textarea
            className="form-control font-monospace"
            rows={4}
            readOnly
            placeholder="Result will appear here…"
            value={outputText}
          />
        </div>
      </div>
    </div>
  );
}
