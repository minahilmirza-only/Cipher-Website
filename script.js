
const SETTINGS = {
  caesar: {
    name: "Caesar Cipher",
    hint: "Whole number, e.g. 3. Each letter moves that many places in the alphabet.",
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
    hint: "Four numbers for the 2×2 matrix, e.g. 3 3 2 5. It must be invertible mod 26.",
    placeholder: "e.g. 3 3 2 5",
  },
  otp: {
    name: "One-Time Pad (OTP)",
    hint: "A random key as long as the message. Never reuse it. Use Generate OTP Key.",
    placeholder: "Same length as the message",
  },
};

// ---------- 2. DEMO CIPHER 
const DEMO_TAG = "[DEMO] ";
const DEMO = {
  encrypt(text) {
    return {
      output: DEMO_TAG + [...text].reverse().join(""),
      trace: ["DEMO ONLY: asli cipher abhi plug nahi hua, sirf text ulta kiya gaya."],
    };
  },
  decrypt(text) {
    const clean = text.startsWith(DEMO_TAG) ? text.slice(DEMO_TAG.length) : text;
    return {
      output: [...clean].reverse().join(""),
      trace: ["DEMO ONLY: asli cipher abhi plug nahi hua, text wapas ulta kiya gaya."],
    };
  },
};

// Real ciphers aise register honge: window.CIPHERS.columnar = { encrypt(text, key), decrypt(text, key) }
function getCipher(id) {
  return (window.CIPHERS && window.CIPHERS[id]) || DEMO;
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
  const box = $("traceOutput"); // optional: sirf tab chalega jab HTML mein yeh box ho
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
  $("genOtpKeyBtn").hidden = id !== "otp"; // OTP key button sirf OTP par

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

  try {
    let result = getCipher(id)[mode](text, key);

    // Agar cipher sirf string return kare to bhi chalega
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

// OTP ki random key: message ki lambai ke barabar, A-Z letters
function generateOtpKey() {
  const length = $("inputText").value.length;
  if (length === 0) {
    showError("Type the message first, so the key can be as long as the message.");
    return;
  }
  clearError();

  let key = "";
  while (key.length < length) {
    const bytes = new Uint8Array(length * 2);
    crypto.getRandomValues(bytes); // Math.random() nahi, kyunki woh secure nahi hota
    for (const b of bytes) {
      if (b < 234 && key.length < length) {
        // 234 = 26 * 9: isse upar ke bytes chhor dete hain taake koi letter zyada na aaye
        key += String.fromCharCode(65 + (b % 26));
      }
    }
  }

  $("keyInput").value = key;
  $("keyInput").type = "text"; // key nazar aaye taake copy ho sake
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

// Ctrl+Enter se bhi Run ho jaye
$("inputText").addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key === "Enter") run();
});

// ---------- 8. START ----------
setMode("encrypt");
applyAlgorithm();