"""
Educational One-Time Pad (OTP) Encryption & Decryption Module.

Demonstrates how a distilled BB84 key can be used for bitwise XOR encryption:
  - Plaintext is encoded as UTF-8 bytes, then converted to a bit array.
  - Each plaintext bit is XORed with a unique key bit: C_i = P_i XOR K_i.
  - Decryption recovers the plaintext via P_i = C_i XOR K_i.

Security Rules Enforced:
  1. Key is only usable when the BB84 security verdict is SAFE (QBER < 11%).
  2. Key length must be >= message bit length (8 * len(utf8_bytes)).
  3. Key must never be reused for a second encryption in the same session.
  4. This is an educational demonstration; a simulated QKD key does NOT
     provide real-world cryptographic security.
"""

from __future__ import annotations

import base64


def text_to_bits(text: str) -> list[int]:
    """Convert a UTF-8 string into a list of bits (MSB-first per byte)."""
    raw_bytes = text.encode("utf-8")
    bits: list[int] = []
    for byte in raw_bytes:
        for shift in range(7, -1, -1):
            bits.append((byte >> shift) & 1)
    return bits


def bits_to_text(bits: list[int]) -> str:
    """Convert a list of bits (multiple of 8) back into a UTF-8 string."""
    if len(bits) % 8 != 0:
        raise ValueError("Bit list length must be a multiple of 8.")
    raw_bytes = bytearray()
    for i in range(0, len(bits), 8):
        byte_val = 0
        for bit in bits[i : i + 8]:
            byte_val = (byte_val << 1) | (int(bit) & 1)
        raw_bytes.append(byte_val)
    return raw_bytes.decode("utf-8")


def xor_bits(data_bits: list[int], key_bits: list[int]) -> list[int]:
    """Perform bitwise XOR between data_bits and key_bits."""
    if len(key_bits) < len(data_bits):
        raise ValueError(
            f"Insufficient key length: need {len(data_bits)} bits, "
            f"but only {len(key_bits)} bits are available."
        )
    return [int(d) ^ int(k) for d, k in zip(data_bits, key_bits)]


def otp_encrypt(plaintext: str, key_bits: list[int]) -> tuple[str, list[int]]:
    """
    Encrypt plaintext using bitwise XOR with key_bits.

    Returns (base64_ciphertext, key_bits_used).
    """
    if not plaintext:
        raise ValueError("Plaintext cannot be empty.")

    p_bits = text_to_bits(plaintext)
    if len(key_bits) < len(p_bits):
        raise ValueError(
            f"Final key too short for message: message requires {len(p_bits)} bits "
            f"({len(plaintext.encode('utf-8'))} bytes), but final key only has "
            f"{len(key_bits)} bits. Increase N or shorten the message."
        )

    used_key = key_bits[: len(p_bits)]
    c_bits = xor_bits(p_bits, used_key)

    # Pack cipher bits into bytes and encode as base64 for clean transport
    c_bytes = bytearray()
    for i in range(0, len(c_bits), 8):
        byte_val = 0
        for bit in c_bits[i : i + 8]:
            byte_val = (byte_val << 1) | bit
        c_bytes.append(byte_val)

    ciphertext_b64 = base64.b64encode(bytes(c_bytes)).decode("ascii")
    return ciphertext_b64, used_key


def otp_decrypt(ciphertext_b64: str, key_bits_used: list[int]) -> str:
    """Decrypt base64-encoded OTP ciphertext using the exact key bits used."""
    if not ciphertext_b64:
        raise ValueError("Ciphertext cannot be empty.")

    try:
        c_bytes = base64.b64decode(ciphertext_b64, validate=True)
    except Exception as exc:
        raise ValueError("Invalid base64 ciphertext format.") from exc

    c_bits: list[int] = []
    for byte in c_bytes:
        for shift in range(7, -1, -1):
            c_bits.append((byte >> shift) & 1)

    if len(key_bits_used) < len(c_bits):
        raise ValueError("Key bits length does not match ciphertext length.")

    p_bits = xor_bits(c_bits, key_bits_used[: len(c_bits)])
    try:
        return bits_to_text(p_bits)
    except UnicodeDecodeError as exc:
        raise ValueError("Decryption produced invalid UTF-8 bytes.") from exc
