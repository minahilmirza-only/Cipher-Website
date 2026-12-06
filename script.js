const SETTINGS = {
  caesar: {
    name: "Caesar Cipher",
    hint: "Whole number, e.g. 3 or -3. Each letter moves that many places in the alphabet.",
    placeholder: "e.g. 3",
  },
  xor: {
    name: "XOR Cipher",
    hint: "Any text. The key repeats along the message. Output is shown as hex bytes.",
    placeholder: "e.g. KEY",
  },
  columnar: {
    name: "Columnar Transposition",
    hint: "A keyword, e.g. HACK. Its letters decide the column order. Padding uses _",
    placeholder: "e.g. HACK",
  },
  hill: {
    name: "Hill Cipher (2×2)",
    hint: "Four numbers for the 2×2 matrix, e.g. 3 3 2 5 (or letters). Must be invertible mod 26.",
    placeholder: "e.g. 3 3 2 5",
  },
  otp: {
    name: "One-Time Pad (OTP)",
    hint: "A random key as long as the message. Never reuse it. Use Generate OTP Key.",
    placeholder: "Same length as the message",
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
  caesar: {
    encrypt(text, keyRaw) {
      const parsed = Number(keyRaw);
      if (!Number.isInteger(parsed)) {
        throw new Error("Caesar key must be a whole integer (e.g., 3 or -3).");
      }
      const shift = mod(parsed, 26);
      const output = text.replace(/[a-zA-Z]/g, (ch) => {
        const base = ch >= "A" && ch <= "Z" ? 65 : 97;
        return String.fromCharCode(base + mod(ch.charCodeAt(0) - base + shift, 26));
      });
      return {
        output,
        trace: [`Normalized shift: ${parsed} -> ${shift} (mod 26)`],
      };
    },
    decrypt(text, keyRaw) {
      const parsed = Number(keyRaw);
      if (!Number.isInteger(parsed)) {
        throw new Error("Caesar key must be a whole integer (e.g., 3 or -3).");
      }
      const shift = mod(parsed, 26);
      const output = text.replace(/[a-zA-Z]/g, (ch) => {
        const base = ch >= "A" && ch <= "Z" ? 65 : 97;
        return String.fromCharCode(base + mod(ch.charCodeAt(0) - base - shift, 26));
      });
      return {
        output,
        trace: [`Normalized shift: ${parsed} -> ${shift} (mod 26), shifted backward`],
      };
    },
  },

  xor: {
    encrypt(text, key) {
      if (!key) throw new Error("XOR key cannot be empty.");
      const hex = [];
      for (let i = 0; i < text.length; i++) {
        const val = text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
        hex.push(val.toString(16).toUpperCase().padStart(2, "0"));
      }
      return {
        output: hex.join(" "),
        trace: [`XORed ${text.length} character(s) with repeating key "${key}" -> Hex`],
      };
    },
    decrypt(text, key) {
      if (!key) throw new Error("XOR key cannot be empty.");
      const parts = text.trim().split(/\s+/).filter(Boolean);
      if (!parts.length) throw new Error("Enter hex bytes to decrypt.");
      let output = "";
      for (let i = 0; i < parts.length; i++) {
        if (!/^[0-9a-fA-F]{1,2}$/.test(parts[i])) {
          throw new Error(`Invalid hex byte: "${parts[i]}"`);
        }
        const byteVal = parseInt(parts[i], 16);
        output += String.fromCharCode(byteVal ^ key.charCodeAt(i % key.length));
      }
      return {
        output,
        trace: [`Decoded ${parts.length} hex byte(s) with repeating key "${key}"`],
      };
    },
  },

  columnar: {
    _ranks(keyword) {
      const cols = keyword.length;
      const rank = new Array(cols);
      for (let i = 0; i < cols; i++) {
        rank[i] = 1;
        for (let j = 0; j < cols; j++) {
          if (keyword[j] < keyword[i] || (keyword[j] === keyword[i] && j < i)) {
            rank[i]++;
          }
        }
      }
      return rank;
    },
    encrypt(text, keyRaw) {
      const key = keyRaw.toUpperCase();
      const cols = key.length;
      const rows = Math.ceil(text.length / cols);
      const padded = text.padEnd(rows * cols, "_");
      const rank = this._ranks(key);

      const grid = Array.from({ length: rows }, () => new Array(cols));
      let k = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          grid[r][c] = padded[k++];
        }
      }

      let output = "";
      for (let n = 1; n <= cols; n++) {
        for (let c = 0; c < cols; c++) {
          if (rank[c] === n) {
            for (let r = 0; r < rows; r++) {
              output += grid[r][c];
            }
          }
        }
      }
      return {
        output,
        trace: [`Grid: ${rows}x${cols} using key "${key}" (padded with '_')`],
      };
    },
    decrypt(text, keyRaw) {
      const key = keyRaw.toUpperCase();
      const cols = key.length;
      if (text.length % cols !== 0) {
        throw new Error(`Ciphertext length must be a multiple of key length (${cols}).`);
      }
      const rows = text.length / cols;
      const rank = this._ranks(key);
      const grid = Array.from({ length: rows }, () => new Array(cols));

      let p = 0;
      for (let n = 1; n <= cols; n++) {
        for (let c = 0; c < cols; c++) {
          if (rank[c] === n) {
            for (let r = 0; r < rows; r++) {
              grid[r][c] = text[p++];
            }
          }
        }
      }

      let decrypted = "";
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          decrypted += grid[r][c];
        }
      }
      return {
        output: decrypted.replace(/_+$/, ""),
        trace: [`Reconstructed ${rows}x${cols} grid using key "${key}" and trimmed trailing '_'`],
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
    encrypt(plaintext, key) {
      const encoder = new TextEncoder();
      const textBytes = encoder.encode(plaintext);
      const keyBytes = encoder.encode(key);
      if (textBytes.length !== keyBytes.length) {
        throw new Error("Key must have the same byte length as plaintext.");
      }
      const encrypted = new Uint8Array(textBytes.length);
      for (let i = 0; i < textBytes.length; i++) {
        encrypted[i] = textBytes[i] ^ keyBytes[i];
      }
      let binary = "";
      for (let i = 0; i < encrypted.length; i++) {
        binary += String.fromCharCode(encrypted[i]);
      }
      return {
        output: btoa(binary),
        trace: [`XORed ${textBytes.length} UTF-8 byte(s) and encoded as Base64`],
      };
    },
    decrypt(ciphertext, key) {
      let binary;
      try {
        binary = atob(ciphertext.trim());
      } catch {
        throw new Error("Ciphertext is not valid Base64.");
      }
      const keyBytes = new TextEncoder().encode(key);
      if (binary.length !== keyBytes.length) {
        throw new Error("Key must have the same byte length as the ciphertext.");
      }
      const decrypted = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        decrypted[i] = binary.charCodeAt(i) ^ keyBytes[i];
      }
      return {
        output: new TextDecoder().decode(decrypted),
        trace: [`Decoded Base64 and XORed ${decrypted.length} byte(s)`],
      };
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
  const s = SETTINGS[id];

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
  const key = $("keyInput").value.trim();
  const text = $("inputText").value;

  if (!key) {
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
  const length = new TextEncoder().encode($("inputText").value).length;
  if (length === 0) {
    showError("Type the message first, so the key can be as long as the message.");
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

// ---------- 7. EVENTS JORNA ----------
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