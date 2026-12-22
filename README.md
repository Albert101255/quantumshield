# QuantumShield — BB84 Quantum Key Distribution & Intrusion Detection Simulator

**Live Website:** https://evaluating-larger-manager-hint.trycloudflare.com

**QuantumShield** is an educational full-stack web application demonstrating the **BB84 Quantum Key Distribution (QKD)** protocol and **eavesdropper (Eve) detection** via quantum measurement disturbance, powered by **Qiskit SDK v2.x**, **Qiskit Aer**, **FastAPI**, and **React + TypeScript + Recharts**.

> **Educational Disclaimer:** QuantumShield is an educational quantum computing and cybersecurity simulator. It is **not** a production-grade cryptographic system. Simulated keys do not provide real-world cryptographic security.

---

## 1. How BB84 Works

### Qubits and Conjugate Bases
In classical computing, bits are `0` or `1`. In BB84, Alice encodes each bit into a single photon (qubit) using one of two non-orthogonal bases:
- **Z-Basis (Rectilinear / Computational):**
  - Bit `0` → $|0\rangle$
  - Bit `1` → $|1\rangle$ (Pauli-$X$ gate)
- **X-Basis (Diagonal / Hadamard):**
  - Bit `0` → $|+\rangle = \frac{|0\rangle + |1\rangle}{\sqrt{2}}$ (Hadamard $H$ gate)
  - Bit `1` → $|-\rangle = \frac{|0\rangle - |1\rangle}{\sqrt{2}}$ ($X$ then $H$ gate)

### Alice → Quantum Channel → Eve → Bob → Security Auditor
1. **Alice** generates $N$ random classical bits and $N$ random bases, creating one `QuantumCircuit(1, 1)` per qubit.
2. **Quantum Channel** transmits each qubit (ideal noiseless or noisy `AerSimulator` with depolarizing and readout errors).
3. **Eve (Optional Intercept-Resend Attack):** With probability $p_{\text{eve}}$, Eve intercepts a qubit, measures it in a random Z or X basis, and prepares a fresh replacement qubit to forward to Bob. Because of the **no-cloning theorem**, measuring in the wrong basis (50% of the time) collapses the superposition and introduces a 50% bit-flip probability when Bob later measures in Alice's basis ($0.5 \times 0.5 = 25\%$ error per intercepted qubit).
4. **Bob** independently chooses $N$ random bases and measures each incoming qubit with 1 shot.
5. **Basis Sifting:** Alice and Bob publicly announce their bases (never their bits) and keep only indices where `alice_bases[i] == bob_bases[i]` (~50% of $N$).
6. **Sample Verification & QBER:** They publicly compare a random subset (default 25%) of the sifted key to calculate the **Quantum Bit Error Rate (QBER)**:
   $$\text{QBER} = \frac{\text{Mismatched Sampled Bits}}{\text{Total Sampled Bits}} \times 100\%$$
   All revealed verification bits are permanently discarded from the final key.
7. **Intrusion Detection (11% Threshold & 95% Wilson CI):** Using the simplified Shor–Preskill reference threshold from the handbook:
   - **QBER < 11.0%** → `ACCEPT / SAFE TO DISTILL`
   - **QBER ≥ 11.0%** → `ABORT / INTRUSION DETECTED` (boundary condition: exact `11.0%` triggers `ABORT`).
   - A **95% Wilson score confidence interval** is also computed and displayed to illustrate finite-sample uncertainty; the educational verdict itself uses the observed QBER point estimate against 11.0% (whereas conservative finite-key QKD protocols compare the upper confidence bound).

---

## 2. Architecture

```mermaid
flowchart LR
    UI["React + TypeScript + Recharts UI"] -->|HTTP JSON /api| API["FastAPI Backend"]
    API --> Engine["BB84 Quantum Engine (Qiskit 2.x + Aer)"]
    Engine --> Alice["Alice Encoder (1 circuit/qubit)"]
    Alice --> Eve["Eve Intercept-Resend"]
    Eve --> Bob["Bob 1-Shot Receiver"]
    Bob --> Auditor["Sifting & QBER Auditor"]
    API --> DB["SQLite History (Metadata Only)"]
    API --> OTPStore["SQLite Sealed OTP Session Store (AES-256-GCM, 24h TTL)"]
```

---

## 3. Setup & Running Locally

### Prerequisites
- **Python 3.10–3.13** (3.11–3.13 recommended for prebuilt `qiskit` and `qiskit-aer` wheels)
- **Node.js 18+** and **npm**

### Option A: Development Mode (Two Terminals)

1. **Clone the repository**
   ```bash
   git clone https://github.com/Albert101255/quantumshield.git
   cd quantumshield
   ```

2. **Start the Backend (Terminal 1)**
   ```bash
   cd backend
   python3 -m venv .venv
   source .venv/bin/activate        # Windows PowerShell: .venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```

3. **Start the Frontend (Terminal 2)**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://127.0.0.1:8000`.

### Option B: Single-Server Mode (Built Frontend + FastAPI)
```bash
cd frontend && npm install && npm run build && cd ..
cd backend && source .venv/bin/activate
uvicorn app.main:app --host 127.0.0.1 --port 8000
```
Open `http://127.0.0.1:8000` in your browser.

### Option C: Docker
```bash
docker build -t quantumshield .
docker run -p 8000:8000 \
  -e QUANTUMSHIELD_ENV=production \
  -e QUANTUMSHIELD_SESSION_SECRET="$(openssl rand -base64 32)" \
  quantumshield
```

### Running Tests
```bash
cd backend
PYTHONPATH=. .venv/bin/pytest -v
```
This runs both `tests/test_bb84.py` (protocol & API tests) and `tests/test_security.py` (AES-256-GCM tampering, secret validation, expired sessions, and barrier-synchronized concurrent OTP consumption).

### Production Deployment
See `render.yaml` and `.env.example`. In production (`QUANTUMSHIELD_ENV=production`), `QUANTUMSHIELD_SESSION_SECRET` must be at least 32 characters and `QUANTUMSHIELD_DB_PATH` should point to a persistent volume (e.g. `/var/data/quantumshield.db`).

---

## 4. API Endpoints

- `GET /api/health` — Backend & Qiskit/Aer version status
- `POST /api/simulate` — Run a full BB84 simulation and record metadata
- `POST /api/simulate/sweep` — Run Monte Carlo QBER vs Eve probability sweep
- `POST /api/simulate/noise-comparison` — Run Ideal, Noisy, Eve, and Eve+Noise benchmarks
- `POST /api/otp/encrypt` — Encrypt plaintext using a `SAFE` session's final key (single-use)
- `POST /api/otp/decrypt` — Decrypt ciphertext using the session's consumed key slice
- `GET /api/history` — List recent simulation metadata from SQLite
- `GET /api/history/{simulation_id}` — Get detailed metadata for a simulation

---

## 5. Expected Reference Benchmarks

- **Ideal channel, no Eve ($p_{\text{eve}} = 0$):** QBER ≈ `0%` → `SAFE`
- **Ideal channel, 50% Eve ($p_{\text{eve}} = 0.5$):** QBER ≈ `12.5%` → Usually `ABORT`
- **Ideal channel, 100% Eve ($p_{\text{eve}} = 1.0$):** QBER ≈ `25%` → `ABORT`
- **Noisy channel (2% depolarizing + 1% readout), no Eve:** QBER ≈ `2%–3%` → `SAFE`
- **Noisy channel + 100% Eve:** QBER ≈ `26%–27%` → `ABORT`

---

## 6. Known Limitations

- **Single-photon idealization:** Real QKD systems experience photon loss, multi-photon pulses (PNS attacks), and detector dark counts.
- **No error correction or privacy amplification:** In production QKD, Cascade/LDPC error correction and Toeplitz hashing privacy amplification are required after sifting.
- **11% threshold simplification:** The 11% Shor–Preskill cutoff is an asymptotic theoretical bound and alone does not guarantee practical finite-key security.
