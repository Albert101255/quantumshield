import React, { useState } from 'react';
import { Lock, ShieldAlert, Unlock } from 'lucide-react';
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
    <section className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-100">
            Educational One-Time Pad (OTP) Demo
          </h3>
        </div>
        <span className="font-mono text-xs text-slate-400">
          Available Key: {simulation.final_key_length} bits ({maxBytes} bytes max)
        </span>
      </div>

      {isBlocked ? (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <div>
            <p className="font-semibold text-red-300">
              One-Time Pad Disabled — Intrusion Detected or Insufficient Key
            </p>
            <p className="mt-1 text-red-200/80">
              Because QBER exceeded the 11% threshold (or remaining key is under 8 bits), this session&apos;s key was discarded and cannot be used for encryption.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={plaintext}
              onChange={(e) => setPlaintext(e.target.value)}
              disabled={keyConsumed || busy}
              placeholder="Enter short plaintext message..."
              className="flex-1 rounded-lg border border-slate-700 bg-[#080e1a] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 disabled:opacity-50"
            />
            <button
              type="button"
              onClick={handleEncrypt}
              disabled={keyConsumed || busy || !plaintext.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Lock className="h-3.5 w-3.5" />
              {keyConsumed ? 'Key Consumed' : 'Encrypt'}
            </button>
            <button
              type="button"
              onClick={handleDecrypt}
              disabled={!encryptResult || busy}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Unlock className="h-3.5 w-3.5" />
              Decrypt
            </button>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}

          {encryptResult && (
            <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-800 bg-[#080e1a] p-4 font-mono text-xs md:grid-cols-2">
              <div>
                <span className="text-[10px] uppercase text-slate-500">
                  Key Bits Used ({encryptResult.key_bits_used_count} bits)
                </span>
                <p className="mt-1 break-all text-cyan-300">
                  {encryptResult.key_bits_used_preview}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-500">
                  Ciphertext (Base64 XOR)
                </span>
                <p className="mt-1 break-all text-amber-300">
                  {encryptResult.ciphertext}
                </p>
              </div>
              {decryptResult && (
                <div className="md:col-span-2 border-t border-slate-800 pt-3">
                  <span className="text-[10px] uppercase text-slate-500">
                    Decrypted Plaintext
                  </span>
                  <p className="mt-1 text-emerald-400">
                    {decryptResult.decrypted_plaintext}
                  </p>
                </div>
              )}
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-slate-500">
            Educational Note: A One-Time Pad requires a truly random key at least as long as the message and must never be reused. This simulator demonstrates XOR mechanics only and does not provide real-world cryptographic security.
          </p>
        </div>
      )}
    </section>
  );
};
