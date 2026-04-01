'use client';

import { useState } from 'react';
import { encryptPayload } from '@/utils/encryption';
import { decryptPayload } from '@/utils/decryptPayload';
import Input from '@/themes/nifty/components/ui-element/Input';
import Button from '@/themes/nifty/components/ui-element/Button';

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

  return (
    <div className="card">
      <div className="card-header">
        <h5 className="card-title mb-0">Encrypt / Decrypt Tool</h5>
      </div>
      <div className="card-body">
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
