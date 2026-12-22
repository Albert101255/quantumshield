import React, { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { bb84Api } from '../services/api';
import type {
  OTPDecryptResponse,
  OTPEncryptResponse,
  SimulationResponse,
} from '../types/bb84';

interface OTPEncryptionPanelProps {
  simulation: SimulationResponse;
}

export const OTPEncryptionPanel: React.FC<OTPEncryptionPanelProps> = ({
  simulation,
}) => {
  const [plaintext, setPlaintext] = useState('HELLO QUANTUM');
  const [encryptResult, setEncryptResult] = useState<OTPEncryptResponse | null>(null);
  const [decryptResult, setDecryptResult] = useState<OTPDecryptResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const keyConsumed = encryptResult !== null;
  const maxBytes = Math.floor(simulation.final_key_length / 8);
  const isBlocked = !simulation.otp_eligible;

  const handleEncrypt = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await bb84Api.otpEncrypt(simulation.simulation_id, plaintext);
      setEncryptResult(res);
      setDecryptResult(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Encryption failed');
    } finally {
      setBusy(false);
    }
  };

  const handleDecrypt = async () => {
    if (!encryptResult) return;
    setError(null);
    setBusy(true);
    try {
      const res = await bb84Api.otpDecrypt(
        simulation.simulation_id,
        encryptResult.ciphertext
      );
      setDecryptResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Decryption failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
            One-Time Pad Verification Tool
          </h3>
          <p className="text-[12px] text-[var(--text-secondary)]">
            Educational bitwise-XOR demonstration using this session&apos;s distilled key.
          </p>
        </div>
        <span
          className="font-mono text-[12px] font-medium tabular-nums"
          style={{
            color: isBlocked ? 'var(--status-error)' : 'var(--status-success)',
          }}
        >
          {isBlocked
            ? 'Ineligible (audit failed)'
            : `Eligible · ${simulation.final_key_length} bits (${maxBytes} bytes max)`}
        </span>
      </div>

      {isBlocked ? (
        <p className="mt-3 text-[13px] text-[var(--text-secondary)]">
          Encryption is disabled because the security audit failed (QBER &ge; 11.0%) or fewer than 8 key bits remain.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={plaintext}
              onChange={(e) => setPlaintext(e.target.value)}
              disabled={keyConsumed || busy}
              aria-label="Plaintext message"
              placeholder="Enter plaintext message..."
              className="flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-50"
            />
            <button
              type="button"
              onClick={handleEncrypt}
              disabled={keyConsumed || busy || !plaintext.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Lock className="h-3.5 w-3.5" />
              {keyConsumed ? 'Key consumed' : 'Encrypt'}
            </button>
            <button
              type="button"
              onClick={handleDecrypt}
              disabled={!encryptResult || busy}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Unlock className="h-3.5 w-3.5" />
              Decrypt
            </button>
          </div>

          {error && (
            <p className="text-[12px] text-[var(--status-error)]">{error}</p>
          )}

          {encryptResult && (
            <div className="grid grid-cols-1 gap-3 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4 font-mono text-[12px] md:grid-cols-2">
              <div>
                <span className="font-sans text-[11px] font-medium text-[var(--status-warning)]">
                  Educational XOR Demo — Key Preview Exposed ({encryptResult.key_bits_used_count} bits)
                </span>
                <p className="mt-1 break-all text-[var(--text-primary)]">
                  {encryptResult.key_bits_used_preview}
                </p>
                <p className="mt-1 font-sans text-[11px] text-[var(--text-muted)]">
                  Displayed strictly for teaching bitwise XOR; real systems never expose key material to the client.
                </p>
              </div>
              <div>
                <span className="font-sans text-[11px] font-medium text-[var(--text-muted)]">
                  Ciphertext (Base64)
                </span>
                <p className="mt-1 break-all text-[var(--text-primary)]">
                  {encryptResult.ciphertext}
                </p>
              </div>
              {decryptResult && (
                <div className="border-t border-[var(--border-subtle)] pt-3 md:col-span-2">
                  <span className="font-sans text-[11px] font-medium text-[var(--text-muted)]">
                    Decrypted plaintext
                  </span>
                  <p className="mt-1 font-medium text-[var(--status-success)]">
                    {decryptResult.decrypted_plaintext}
                  </p>
                </div>
              )}
            </div>
          )}

          <p className="text-[11px] text-[var(--text-muted)]">
            Because error correction and privacy amplification are not implemented, this remaining key is a simulated demonstration key, not a production-secure key. Keys are single-use and must be at least as long as the message.
          </p>
        </div>
      )}
    </section>
  );
};
