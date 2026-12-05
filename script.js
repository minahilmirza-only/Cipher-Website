(function () {
  const mod26 = (n) => ((n % 26) + 26) % 26;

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

  function modInverse(a, m) {
    const base = ((a % m) + m) % m;
    for (let x = 1; x < m; x++) {
      if ((base * x) % m === 1) return x;
    }
    return null;
  }

  const ciphers = {
    caesar: {
      keyHint: "Enter an integer shift (e.g., 3). Non-letters remain unchanged.",
      encrypt(plainText, keyRaw) {
        const trimmed = String(keyRaw).trim();
        if (trimmed === "" || !/^[+-]?\d+$/.test(trimmed)) {
          throw new Error("Caesar key must be a whole integer (e.g., 3 or -2).");
        }
        const shift = Number(trimmed);
        return plainText.replace(/[a-zA-Z]/g, (ch) => {
          const isUpper = ch >= "A" && ch <= "Z";
          const codeBase = isUpper ? 65 : 97;
          const idx = ch.charCodeAt(0) - codeBase;
          return String.fromCharCode(codeBase + mod26(idx + shift));
        });
      },
      decrypt(cipherText, keyRaw) {
        const trimmed = String(keyRaw).trim();
        if (trimmed === "" || !/^[+-]?\d+$/.test(trimmed)) {
          throw new Error("Caesar key must be a whole integer (e.g., 3 or -2).");
        }
        const shift = Number(trimmed);
        return this.encrypt(cipherText, -shift);
      }
    },

    xor: {
      keyHint: "Enter a non-empty text key. Encrypt outputs Hex; Decrypt expects Hex.",
      encrypt(plainText, keyRaw) {
        if (!keyRaw || keyRaw.length === 0) {
          throw new Error("XOR key cannot be empty.");
        }
        const hexBytes = [];
        for (let i = 0; i < plainText.length; i++) {
          const xorVal = plainText.charCodeAt(i) ^ keyRaw.charCodeAt(i % keyRaw.length);
          hexBytes.push(xorVal.toString(16).padStart(2, "0"));
        }
        return hexBytes.join(" ");
      },
      decrypt(cipherHex, keyRaw) {
        if (!keyRaw || keyRaw.length === 0) {
          throw new Error("XOR key cannot be empty.");
        }
        const cleaned = cipherHex.trim().replace(/\s+/g, "");
        if (!/^[0-9a-fA-F]+$/.test(cleaned) || cleaned.length % 2 !== 0) {
          throw new Error("XOR ciphertext must be valid hex bytes (e.g., 1a 2b 3c).");
        }
        let result = "";
        for (let i = 0; i < cleaned.length; i += 2) {
          const byteVal = parseInt(cleaned.slice(i, i + 2), 16);
          const kCode = keyRaw.charCodeAt((i / 2) % keyRaw.length);
          result += String.fromCharCode(byteVal ^ kCode);
        }
        return result;
      }
    },

    columnar: {
      keyHint: "Enter an alphabetic keyword of 2+ letters (e.g., CIPHER). Short rows padded with 'X'.",
      _columnOrder(keyword) {
        const chars = keyword
          .toUpperCase()
          .split("")
          .map((ch, idx) => ({ ch, idx }));
        chars.sort((a, b) => (a.ch === b.ch ? a.idx - b.idx : a.ch.localeCompare(b.ch)));
        const order = new Array(chars.length);
        chars.forEach((item, sortedRank) => {
          order[item.idx] = sortedRank;
        });
        return order;
      },
      encrypt(plainText, keyRaw) {
        const key = keyRaw.trim().replace(/[^a-zA-Z]/g, "");
        if (key.length < 2) {
          throw new Error("Columnar key must have at least 2 letters (e.g., CIPHER).");
        }
        const cleanText = plainText.replace(/\s+/g, "").toUpperCase();
        if (!cleanText) {
          throw new Error("Enter at least one non-space character to encrypt.");
        }

        const cols = key.length;
        const rows = Math.ceil(cleanText.length / cols);
        const padded = cleanText.padEnd(rows * cols, "X");
        const order = this._columnOrder(key);

        const rankToCol = new Array(cols);
        order.forEach((rank, colIdx) => {
          rankToCol[rank] = colIdx;
        });

        let cipher = "";
        for (let rank = 0; rank < cols; rank++) {
          const colIdx = rankToCol[rank];
          for (let r = 0; r < rows; r++) {
            cipher += padded[r * cols + colIdx];
          }
        }
        return cipher;
      },
      decrypt(cipherText, keyRaw) {
        const key = keyRaw.trim().replace(/[^a-zA-Z]/g, "");
        if (key.length < 2) {
          throw new Error("Columnar key must have at least 2 letters (e.g., CIPHER).");
        }
        const cleanCipher = cipherText.replace(/\s+/g, "").toUpperCase();
        const cols = key.length;
        if (!cleanCipher || cleanCipher.length % cols !== 0) {
          throw new Error(`Ciphertext length must be a multiple of key length (${cols}).`);
        }

        const rows = cleanCipher.length / cols;
        const order = this._columnOrder(key);
        const rankToCol = new Array(cols);
        order.forEach((rank, colIdx) => {
          rankToCol[rank] = colIdx;
        });

        const grid = Array.from({ length: rows }, () => new Array(cols).fill(""));
        let cursor = 0;
        for (let rank = 0; rank < cols; rank++) {
          const colIdx = rankToCol[rank];
          for (let r = 0; r < rows; r++) {
            grid[r][colIdx] = cleanCipher[cursor++];
          }
        }

        let plain = "";
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            plain += grid[r][c];
          }
        }
        return plain;
      }
    },

    hill: {
      keyHint: "Enter 4 integers for 2×2 matrix [a, b; c, d] (e.g., 3, 3, 2, 5). gcd(det, 26) must be 1.",
      _parseMatrix(keyRaw) {
        const parts = keyRaw.trim().split(/[\s,;]+/).filter(Boolean);
        if (parts.length !== 4) {
          throw new Error("Hill 2×2 key requires 4 integers: a, b, c, d.");
        }
        if (parts.some((p) => !/^[+-]?\d+$/.test(p))) {
          throw new Error("All 4 Hill matrix entries must be integers.");
        }
        const nums = parts.map(Number);
        const [a, b, c, d] = nums.map(mod26);
        const det = mod26(a * d - b * c);
        if (gcd(det, 26) !== 1) {
          throw new Error(`Invalid key matrix: determinant (${det}) is not coprime to 26.`);
        }
        return { a, b, c, d, det };
      },
      encrypt(plainText, keyRaw) {
        const { a, b, c, d } = this._parseMatrix(keyRaw);
        let letters = plainText.replace(/[^a-zA-Z]/g, "").toUpperCase();
        if (!letters) {
          throw new Error("Hill cipher requires alphabetic letters (A-Z).");
        }
        if (letters.length % 2 !== 0) {
          letters += "X";
        }

        let out = "";
        for (let i = 0; i < letters.length; i += 2) {
          const x1 = letters.charCodeAt(i) - 65;
          const x2 = letters.charCodeAt(i + 1) - 65;
          const y1 = mod26(a * x1 + b * x2);
          const y2 = mod26(c * x1 + d * x2);
          out += String.fromCharCode(65 + y1, 65 + y2);
        }
        return out;
      },
      decrypt(cipherText, keyRaw) {
        const { a, b, c, d, det } = this._parseMatrix(keyRaw);
        const letters = cipherText.replace(/[^a-zA-Z]/g, "").toUpperCase();
        if (!letters || letters.length % 2 !== 0) {
          throw new Error("Hill 2×2 ciphertext must have an even number of letters (A-Z).");
        }

        const detInv = modInverse(det, 26);
        if (detInv === null) {
          throw new Error("Key matrix has no modular inverse mod 26.");
        }
        const invA = mod26(detInv * d);
        const invB = mod26(detInv * -b);
        const invC = mod26(detInv * -c);
        const invD = mod26(detInv * a);

        let out = "";
        for (let i = 0; i < letters.length; i += 2) {
          const y1 = letters.charCodeAt(i) - 65;
          const y2 = letters.charCodeAt(i + 1) - 65;
          const x1 = mod26(invA * y1 + invB * y2);
          const x2 = mod26(invC * y1 + invD * y2);
          out += String.fromCharCode(65 + x1, 65 + x2);
        }
        return out;
      }
    },

    otp: {
      keyHint: "Enter an alphabetic key (A-Z) at least as long as your message.",
      encrypt(plainText, keyRaw) {
        const letters = plainText.replace(/[^a-zA-Z]/g, "").toUpperCase();
        const key = keyRaw.replace(/[^a-zA-Z]/g, "").toUpperCase();
        if (!letters) {
          throw new Error("OTP requires alphabetic plaintext (A-Z).");
        }
        if (key.length < letters.length) {
          throw new Error(`OTP key needs at least ${letters.length} letters (got ${key.length}).`);
        }
        let cipher = "";
        for (let i = 0; i < letters.length; i++) {
          const p = letters.charCodeAt(i) - 65;
          const k = key.charCodeAt(i) - 65;
          cipher += String.fromCharCode(65 + mod26(p + k));
        }
        return cipher;
      },
      decrypt(cipherText, keyRaw) {
        const cipher = cipherText.replace(/[^a-zA-Z]/g, "").toUpperCase();
        const key = keyRaw.replace(/[^a-zA-Z]/g, "").toUpperCase();
        if (!cipher) {
          throw new Error("OTP requires alphabetic ciphertext (A-Z).");
        }
        if (key.length < cipher.length) {
          throw new Error(`OTP key needs at least ${cipher.length} letters (got ${key.length}).`);
        }
        let plain = "";
        for (let i = 0; i < cipher.length; i++) {
          const c = cipher.charCodeAt(i) - 65;
          const k = key.charCodeAt(i) - 65;
          plain += String.fromCharCode(65 + mod26(c - k));
        }
        return plain;
      }
    }
  };

  const algorithmSelect = document.getElementById("algorithmSelect");
  const encryptModeBtn = document.getElementById("encryptModeBtn");
  const decryptModeBtn = document.getElementById("decryptModeBtn");
  const keyInput = document.getElementById("keyInput");
  const toggleKeyBtn = document.getElementById("toggleKeyBtn");
  const keyHint = document.getElementById("keyHint");
  const genOtpKeyBtn = document.getElementById("genOtpKeyBtn");
  const inputLabel = document.getElementById("inputLabel");
  const inputText = document.getElementById("inputText");
  const outputLabel = document.getElementById("outputLabel");
  const outputText = document.getElementById("outputText");
  const runBtn = document.getElementById("runBtn");
  const swapBtn = document.getElementById("swapBtn");
  const clearBtn = document.getElementById("clearBtn");
  const copyBtn = document.getElementById("copyBtn");
  const errorBox = document.getElementById("errorBox");

  let currentMode = "encrypt";

  function syncAlgorithmUI() {
    const selected = algorithmSelect.value;
    keyHint.textContent = ciphers[selected]?.keyHint || "Enter the secret key.";
    genOtpKeyBtn.hidden = selected !== "otp";
    hideError();
  }

  function setMode(mode) {
    currentMode = mode;
    const isEncrypt = mode === "encrypt";
    encryptModeBtn.classList.toggle("active", isEncrypt);
    decryptModeBtn.classList.toggle("active", !isEncrypt);
    inputLabel.textContent = isEncrypt ? "Plaintext" : "Ciphertext";
    outputLabel.textContent = isEncrypt ? "Ciphertext" : "Plaintext";
    runBtn.textContent = isEncrypt ? "Generate Ciphertext" : "Decrypt to Plaintext";
    hideError();
  }

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.hidden = false;
  }

  function hideError() {
    errorBox.textContent = "";
    errorBox.hidden = true;
  }

  toggleKeyBtn?.addEventListener("click", () => {
    const isHidden = keyInput.type === "password";
    keyInput.type = isHidden ? "text" : "password";
    toggleKeyBtn.textContent = isHidden ? "Hide" : "Show";
  });

  genOtpKeyBtn.addEventListener("click", () => {
    const len = Math.max(1, inputText.value.replace(/[^a-zA-Z]/g, "").length);
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const bytes = new Uint32Array(len);
    window.crypto.getRandomValues(bytes);
    let key = "";
    for (let i = 0; i < len; i++) {
      key += alphabet[bytes[i] % 26];
    }
    keyInput.value = key;
    hideError();
  });

  runBtn.addEventListener("click", () => {
    hideError();
    const cipher = ciphers[algorithmSelect.value];
    if (!cipher) {
      showError("Please choose a valid cipher.");
      return;
    }
    if (!inputText.value.trim()) {
      showError(`Please enter ${currentMode === "encrypt" ? "plaintext" : "ciphertext"}.`);
      return;
    }
    if (!keyInput.value.trim()) {
      showError("Please enter a secret key.");
      return;
    }

    try {
      outputText.value =
        currentMode === "encrypt"
          ? cipher.encrypt(inputText.value, keyInput.value)
          : cipher.decrypt(inputText.value, keyInput.value);
    } catch (err) {
      showError(err.message || "Unable to complete operation.");
    }
  });

  swapBtn.addEventListener("click", () => {
    if (!outputText.value) return;
    inputText.value = outputText.value;
    outputText.value = "";
    setMode(currentMode === "encrypt" ? "decrypt" : "encrypt");
  });

  clearBtn.addEventListener("click", () => {
    inputText.value = "";
    outputText.value = "";
    keyInput.value = "";
    keyInput.type = "password";
    if (toggleKeyBtn) toggleKeyBtn.textContent = "Show";
    hideError();
  });

  copyBtn.addEventListener("click", async () => {
    if (!outputText.value) return;
    try {
      await navigator.clipboard.writeText(outputText.value);
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = "Copy"), 1200);
    } catch {
      showError("Could not copy automatically.");
    }
  });

  encryptModeBtn.addEventListener("click", () => setMode("encrypt"));
  decryptModeBtn.addEventListener("click", () => setMode("decrypt"));
  algorithmSelect.addEventListener("change", syncAlgorithmUI);

  syncAlgorithmUI();
  setMode("encrypt");
})();