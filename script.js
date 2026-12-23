const SETTINGS = {
  affine: {
    name: "Affine Cipher",
    hint: "Two integers a and b, e.g. 5, 8. gcd(a, 26) must be 1 so decryption works.",
    placeholder: "e.g. 5, 8",
  },
  fibonacci: {
    name: "Fibonacci Shift Cipher",
    hint: "Two whole numbers: the first two Fibonacci numbers, e.g. 1 1. Each letter is shifted by the next Fibonacci number (mod 26); case and symbols stay intact.",
    placeholder: "e.g. 1 1",
  },
  bifid: {
    name: "Bifid Cipher",
    hint: "Optional keyword for 5×5 Polybius grid (J = I, period = 5). Leave empty for standard grid.",
    placeholder: "e.g. SECRET (or blank)",
  },
    hill: {
    name: "Hill Cipher (2×2)",
    hint: "Four numbers for the 2×2 matrix, e.g. 3 4 24 23 (or letters like DEYX). Must be invertible mod 26.",
    placeholder: "e.g. 3 4 24 23",
  },
  otp: {
    name: "One-Time Pad (OTP)",
    hint: "Letters A-Z only, exactly as many as the letters in the message. Use Generate OTP Key for a random key, and never reuse it.",
    placeholder: "e.g. MONEY (one key letter per message letter)",
  },
};

// ---------- 1. MATH & MATRIX HELPERS ----------
const mod = (n, m) => (((n % m) + m) % m);

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

function modInverse(a, m = 26) {
  const base = mod(a, m);
  if (gcd(base, m) !== 1) return -1;
  for (let x = 1; x < m; x++) {
    if (mod(base * x, m) === 1) return x;
  }
  return -1;
}

function getMinor(matrix, row, col) {
  const n = matrix.length;
  const minor = [];
  for (let i = 0; i < n; i++) {
    if (i === row) continue;
    const currentRow = [];
    for (let j = 0; j < n; j++) {
      if (j === col) continue;
      currentRow.push(matrix[i][j]);
    }
    minor.push(currentRow);
  }
  return minor;
}

function determinant(matrix) {
  const n = matrix.length;
  if (n === 1) return matrix[0][0];
  if (n === 2) return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];

  let det = 0;
  for (let j = 0; j < n; j++) {
    const sign = j % 2 === 0 ? 1 : -1;
    det += sign * matrix[0][j] * determinant(getMinor(matrix, 0, j));
  }
  return det;
}

function inverseMatrix(matrix) {
  const n = matrix.length;
  const detInv = modInverse(mod(determinant(matrix), 26), 26);
  if (detInv === -1) return null;

  const inv = Array.from({ length: n }, () => new Array(n).fill(0));
  if (n === 1) {
    inv[0][0] = detInv;
    return inv;
  }

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const sign = (i + j) % 2 === 0 ? 1 : -1;
      const cofactor = sign * determinant(getMinor(matrix, i, j));
      inv[j][i] = mod(cofactor * detInv, 26);
    }
  }
  return inv;
}

function multiplyMatrixText(text, matrix) {
  const n = matrix.length;
  let out = "";
  for (let start = 0; start < text.length; start += n) {
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let j = 0; j < n; j++) {
        sum += matrix[i][j] * (text.charCodeAt(start + j) - 65);
      }
      out += String.fromCharCode(65 + mod(sum, 26));
    }
  }
  return out;
}

// ---------- 2. REAL CIPHERS REGISTRY ----------
window.CIPHERS = {
  affine: {
    _parseKeys(keyRaw) {
      const parts = keyRaw.trim().split(/[\s,]+/).filter(Boolean);
      if (parts.length !== 2) {
        throw new Error("Affine key requires two integers a and b (e.g., 5, 8).");
      }
      const aNum = Number(parts[0]);
      const bNum = Number(parts[1]);
      if (!Number.isInteger(aNum) || !Number.isInteger(bNum)) {
        throw new Error("Both 'a' and 'b' must be whole integers.");
      }
      const a = mod(aNum, 26);
      const b = mod(bNum, 26);
      const aInv = modInverse(a, 26);
      if (gcd(a, 26) !== 1 || aInv === -1) {
        throw new Error(`Invalid key 'a' (${aNum}): gcd(a, 26) must be 1.`);
      }
      return { a, b, aInv };
    },
    encrypt(text, keyRaw) {
      const { a, b } = this._parseKeys(keyRaw);
      const output = text.replace(/[a-zA-Z]/g, (ch) => {
        const isUpper = ch >= "A" && ch <= "Z";
        const base = isUpper ? 65 : 97;
        const x = ch.charCodeAt(0) - base;
        const y = mod(a * x + b, 26);
        return String.fromCharCode(base + y);
      });
      return {
        output,
        trace: [`Affine Encrypt with a=${a}, b=${b}: E(x) = (${a}x + ${b}) mod 26`],
      };
    },
    decrypt(text, keyRaw) {
      const { a, b, aInv } = this._parseKeys(keyRaw);
      const output = text.replace(/[a-zA-Z]/g, (ch) => {
        const isUpper = ch >= "A" && ch <= "Z";
        const base = isUpper ? 65 : 97;
        const y = ch.charCodeAt(0) - base;
        const x = mod(aInv * (y - b), 26);
        return String.fromCharCode(base + x);
      });
      return {
        output,
        trace: [
          `Affine Decrypt with a=${a}, a⁻¹=${aInv} (mod 26), b=${b}: D(y) = ${aInv}(y - ${b}) mod 26`,
        ],
      };
    },
  },

  fibonacci: {
    // Key = Fibonacci ke pehle do number (jaise "1 1" ya "1, 1")
    _parseSeeds(keyRaw) {
      const parts = keyRaw.trim().split(/[\s,]+/).filter(Boolean);
      if (parts.length !== 2) {
        throw new Error("Fibonacci key needs two whole numbers (e.g., 1 1).");
      }
      const s1 = Number(parts[0]);
      const s2 = Number(parts[1]);
      if (!Number.isInteger(s1) || !Number.isInteger(s2)) {
        throw new Error("Both starting numbers must be whole integers.");
      }
      return { s1, s2, a: mod(s1, 26), b: mod(s2, 26) };
    },
    // direction: +1 = encrypt (shift aage), -1 = decrypt (shift peeche)
    _shiftText(text, keyRaw, direction) {
      const { s1, s2, a: startA, b: startB } = this._parseSeeds(keyRaw);
      let a = startA;
      let b = startB;

      const shifts = [];
      const steps = [];
      const sign = direction === 1 ? "+" : "-";

      const output = text.replace(/[a-zA-Z]/g, (ch) => {
        const base = ch >= "A" && ch <= "Z" ? 65 : 97;
        const p = ch.charCodeAt(0) - base;
        const c = mod(p + direction * a, 26);
        const out = String.fromCharCode(base + c);

        if (steps.length < 10) {
          steps.push(`  ${ch} (${p}) ${sign} ${a} = ${c} -> ${out}`);
        }
        shifts.push(a);

        const next = (a + b) % 26; // mod 26 rakho taake number bare na hon
        a = b;
        b = next;
        return out;
      });

      const trace = [
        `Key: first two Fibonacci numbers = ${s1}, ${s2} (mod 26: ${mod(s1, 26)}, ${mod(s2, 26)})`,
      ];

      if (shifts.length === 0) {
        trace.push("No letters found, so the text is unchanged.");
      } else {
        trace.push(
          `Shift for each letter = next Fibonacci number mod 26: ${shifts.slice(0, 12).join(", ")}${shifts.length > 12 ? ", ..." : ""}`
        );
        trace.push(direction === 1 ? "Encrypt: new = (letter + shift) mod 26" : "Decrypt: old = (letter - shift) mod 26");
        trace.push(...steps);
        if (shifts.length > steps.length) {
          trace.push(`  ... and ${shifts.length - steps.length} more letter(s)`);
        }
      }

      return { output, trace };
    },
    encrypt(text, keyRaw) {
      return this._shiftText(text, keyRaw, 1);
    },
    decrypt(text, keyRaw) {
      return this._shiftText(text, keyRaw, -1);
    },
  },

  bifid: {
    _baseAlphabet: "ABCDEFGHIKLMNOPQRSTUVWXYZ",
    _period: 5,
    _buildGrid(keyword) {
      let grid = "";
      const seen = new Set();
      const cleanKey = (keyword || "").toUpperCase().replace(/J/g, "I");
      for (const ch of cleanKey) {
        if (this._baseAlphabet.includes(ch) && !seen.has(ch)) {
          seen.add(ch);
          grid += ch;
        }
      }
      for (const ch of this._baseAlphabet) {
        if (!seen.has(ch)) {
          seen.add(ch);
          grid += ch;
        }
      }
      return grid;
    },
    _encryptBlock(block, grid) {
      const len = block.length;
      const rows = [];
      const cols = [];
      for (let i = 0; i < len; i++) {
        const pos = grid.indexOf(block[i]);
        rows.push(Math.floor(pos / 5));
        cols.push(pos % 5);
      }
      const combined = rows.concat(cols);
      let out = "";
      for (let i = 0; i < combined.length; i += 2) {
        const pos = combined[i] * 5 + combined[i + 1];
        out += grid[pos];
      }
      return out;
    },
    _decryptBlock(block, grid) {
      const len = block.length;
      const combined = [];
      for (let i = 0; i < len; i++) {
        const pos = grid.indexOf(block[i]);
        combined.push(Math.floor(pos / 5));
        combined.push(pos % 5);
      }
      let out = "";
      for (let i = 0; i < len; i++) {
        const r = combined[i];
        const c = combined[len + i];
        out += grid[r * 5 + c];
      }
      return out;
    },
    encrypt(text, keyRaw) {
      const grid = this._buildGrid(keyRaw);
      const prepared = text.toUpperCase().replace(/J/g, "I");
      let lettersOnly = "";
      for (const ch of prepared) {
        if (grid.includes(ch)) lettersOnly += ch;
      }

      let encLetters = "";
      for (let i = 0; i < lettersOnly.length; i += this._period) {
        const block = lettersOnly.slice(i, i + this._period);
        encLetters += this._encryptBlock(block, grid);
      }

      let idx = 0;
      let output = "";
      for (const ch of prepared) {
        output += grid.includes(ch) ? encLetters[idx++] : ch;
      }

      return {
        output,
        trace: [
          `Polybius grid built (J = I, period = ${this._period})`,
          `Encrypted ${lettersOnly.length} letter(s) in blocks of ${this._period}`,
        ],
      };
    },
    decrypt(text, keyRaw) {
      const grid = this._buildGrid(keyRaw);
      const prepared = text.toUpperCase().replace(/J/g, "I");
      let lettersOnly = "";
      for (const ch of prepared) {
        if (grid.includes(ch)) lettersOnly += ch;
      }

      let decLetters = "";
      for (let i = 0; i < lettersOnly.length; i += this._period) {
        const block = lettersOnly.slice(i, i + this._period);
        decLetters += this._decryptBlock(block, grid);
      }

      let idx = 0;
      let output = "";
      for (const ch of prepared) {
        output += grid.includes(ch) ? decLetters[idx++] : ch;
      }

      return {
        output,
        trace: [
          `Decrypted ${lettersOnly.length} letter(s) using Polybius grid (period = ${this._period})`,
        ],
      };
    },
  },

  hill: {
    _parseMatrix(keyText) {
      const numbers = [];
      if (/\d/.test(keyText)) {
        const parts = keyText.split(/[\s,]+/).filter(Boolean);
        for (const part of parts) {
          const num = Number(part);
          if (!Number.isInteger(num)) {
            throw new Error("Key must contain only numbers or only letters.");
          }
          numbers.push(mod(num, 26));
        }
      } else {
        for (const ch of keyText.toUpperCase()) {
          if (ch >= "A" && ch <= "Z") {
            numbers.push(ch.charCodeAt(0) - 65);
          }
        }
      }

      const size = Math.round(Math.sqrt(numbers.length));
      if (numbers.length === 0 || size * size !== numbers.length) {
        throw new Error("Key length must be a perfect square (4, 9, 16 ...).");
      }

      const matrix = Array.from({ length: size }, (_, i) =>
        numbers.slice(i * size, (i + 1) * size)
      );
      const detMod = mod(determinant(matrix), 26);
      if (gcd(detMod, 26) !== 1 || modInverse(detMod, 26) === -1) {
        throw new Error("This key cannot be used (not invertible mod 26). Try another key.");
      }
      return { matrix, size };
    },
    _cleanLetters(input) {
      return input.replace(/[^a-zA-Z]/g, "").toUpperCase();
    },
    encrypt(text, keyRaw) {
      const { matrix, size } = this._parseMatrix(keyRaw);
      let clean = this._cleanLetters(text);
      if (!clean) throw new Error("Please enter some letters (A-Z) in the message.");
      while (clean.length % size !== 0) {
        clean += "X";
      }
      return {
        output: multiplyMatrixText(clean, matrix),
        trace: [`Matrix size: ${size}x${size}, processed letters: ${clean}`],
      };
    },
    decrypt(text, keyRaw) {
      const { matrix, size } = this._parseMatrix(keyRaw);
      const clean = this._cleanLetters(text);
      if (!clean || clean.length % size !== 0) {
        throw new Error(`Ciphertext letters must be a non-empty multiple of ${size}.`);
      }
      const inv = inverseMatrix(matrix);
      if (!inv) throw new Error("Inverse matrix does not exist for this key.");
      return {
        output: multiplyMatrixText(clean, inv),
        trace: [`Decrypted ${size}x${size} blocks using modular inverse matrix`],
      };
    },
  },

  otp: {
    // Key sirf A-Z letters ho, aur message ke letters ke barabar lambi
    _cleanKey(keyRaw) {
      const key = keyRaw.trim().toUpperCase();
      if (!/^[A-Z]+$/.test(key)) {
        throw new Error("OTP key must contain only letters A-Z (no spaces or numbers).");
      }
      return key;
    },
    // direction: +1 = encrypt (P + K), -1 = decrypt (C - K)
    _apply(text, keyRaw, direction) {
      const key = this._cleanKey(keyRaw);
      const letterCount = (text.match(/[a-zA-Z]/g) || []).length;

      if (letterCount === 0) {
        throw new Error("Please enter some letters (A-Z) in the message.");
      }
      if (key.length !== letterCount) {
        throw new Error(
          `Key must have exactly ${letterCount} letter(s), one for each letter of the message (your key has ${key.length}).`
        );
      }

      const sign = direction === 1 ? "+" : "-";
      const steps = [];
      let i = 0;

      const output = text.replace(/[a-zA-Z]/g, (ch) => {
        const base = ch >= "A" && ch <= "Z" ? 65 : 97;
        const p = ch.charCodeAt(0) - base;
        const k = key.charCodeAt(i) - 65;
        const c = mod(p + direction * k, 26);
        const out = String.fromCharCode(base + c);

        if (steps.length < 10) {
          steps.push(`  ${ch} (${p}) ${sign} ${key[i]} (${k}) = ${c} -> ${out}`);
        }
        i++;
        return out;
      });

      const trace = [
        `Key length = number of message letters = ${letterCount}. Each key letter is used exactly once.`,
        direction === 1 ? "Encrypt: C = (P + K) mod 26" : "Decrypt: P = (C - K) mod 26",
        ...steps,
      ];
      if (letterCount > steps.length) {
        trace.push(`  ... and ${letterCount - steps.length} more letter(s)`);
      }
      return { output, trace };
    },
    encrypt(text, keyRaw) {
      return this._apply(text, keyRaw, 1);
    },
    decrypt(text, keyRaw) {
      return this._apply(text, keyRaw, -1);
    },
  },
};

function getCipher(id) {
  return window.CIPHERS && window.CIPHERS[id];
}

// ---------- 3. STATE ----------
let mode = "encrypt";

const $ = (id) => document.getElementById(id);

// ---------- 4. ERROR AUR TRACE ----------
function showError(message) {
  $("errorBox").textContent = message;
  $("errorBox").hidden = false;
}

function clearError() {
  $("errorBox").textContent = "";
  $("errorBox").hidden = true;
}

function showTrace(lines) {
  const box = $("traceOutput");
  if (box) box.textContent = lines.length ? lines.join("\n") : "No steps provided.";
}

function resetTrace() {
  const box = $("traceOutput");
  if (box) box.textContent = "Run a cipher to see the steps here.";
}

// ---------- 5. SCREEN UPDATE ----------
function setMode(newMode) {
  mode = newMode;
  const enc = mode === "encrypt";

  $("encryptModeBtn").classList.toggle("active", enc);
  $("decryptModeBtn").classList.toggle("active", !enc);

  $("inputLabel").textContent = enc ? "Plaintext" : "Ciphertext";
  $("outputLabel").textContent = enc ? "Ciphertext" : "Plaintext";
  $("runBtn").textContent = enc ? "Generate Ciphertext" : "Recover Plaintext";
  $("inputText").placeholder = enc
    ? "Type your message here..."
    : "Paste the ciphertext here...";
}

function applyAlgorithm() {
  const id = $("algorithmSelect").value;
  const s = SETTINGS[id] || SETTINGS.affine;

  $("keyHint").textContent = s.hint;
  $("keyInput").placeholder = s.placeholder;
  $("genOtpKeyBtn").hidden = id !== "otp";

  $("keyInput").value = "";
  $("outputText").value = "";
  clearError();
  resetTrace();
}

// ---------- 6. BUTTONS KA KAAM ----------
function run() {
  clearError();

  const id = $("algorithmSelect").value;
  const key = $("keyInput").value;
  const text = $("inputText").value;

  if (id !== "bifid" && !key.trim()) {
    showError("Please enter a key.");
    return;
  }
  if (!text) {
    showError("Please enter some text.");
    return;
  }

  const cipher = getCipher(id);
  if (!cipher) {
    showError("Selected cipher is not implemented.");
    return;
  }

  try {
    let result = cipher[mode](text, key);
    if (typeof result === "string") {
      result = { output: result, trace: [] };
    }

    $("outputText").value = result.output;
    showTrace(result.trace || []);
  } catch (err) {
    $("outputText").value = "";
    showError(err.message);
  }
}

function swap() {
  const out = $("outputText").value;
  if (!out) {
    showError("There is no output to use yet.");
    return;
  }
  clearError();
  $("inputText").value = out;
  $("outputText").value = "";
  resetTrace();
  setMode(mode === "encrypt" ? "decrypt" : "encrypt");
}

function clearAll() {
  $("inputText").value = "";
  $("outputText").value = "";
  clearError();
  resetTrace();
}

function toggleKey() {
  const hidden = $("keyInput").type === "password";
  $("keyInput").type = hidden ? "text" : "password";
  $("toggleKeyBtn").textContent = hidden ? "Hide" : "Show";
}

async function copyOutput() {
  const out = $("outputText").value;
  if (!out) return;
  try {
    await navigator.clipboard.writeText(out);
    $("copyBtn").textContent = "Copied ✓";
    setTimeout(() => {
      $("copyBtn").textContent = "Copy";
    }, 1200);
  } catch (err) {
    showError("Copy failed. Select the output and press Ctrl+C.");
  }
}

function generateOtpKey() {
  const length = ($("inputText").value.match(/[a-zA-Z]/g) || []).length;
  if (length === 0) {
    showError("Type the message first (key has one letter for each letter of the message).");
    return;
  }
  clearError();

  let key = "";
  while (key.length < length) {
    const bytes = new Uint8Array(length * 2);
    crypto.getRandomValues(bytes);
    for (const b of bytes) {
      if (b < 234 && key.length < length) {
        key += String.fromCharCode(65 + (b % 26));
      }
    }
  }

  $("keyInput").value = key;
  $("keyInput").type = "text";
  $("toggleKeyBtn").textContent = "Hide";
}

// ---------- 7. EVENTS COMBINING ----------
$("algorithmSelect").addEventListener("change", applyAlgorithm);
$("encryptModeBtn").addEventListener("click", () => setMode("encrypt"));
$("decryptModeBtn").addEventListener("click", () => setMode("decrypt"));
$("runBtn").addEventListener("click", run);
$("swapBtn").addEventListener("click", swap);
$("clearBtn").addEventListener("click", clearAll);
$("toggleKeyBtn").addEventListener("click", toggleKey);
$("copyBtn").addEventListener("click", copyOutput);
$("genOtpKeyBtn").addEventListener("click", generateOtpKey);

$("inputText").addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key === "Enter") run();
});

// ---------- 8. START ----------
setMode("encrypt");
applyAlgorithm();