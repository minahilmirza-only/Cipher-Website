
const META = {
  xor: {
    badge: "Member 1 (Roll #01)",
    title: "XOR Bitwise Cipher",
    desc: "Converts each character to its 8-bit code and applies exclusive-OR with the repeating key.",
    keyLabel: "Secret XOR Key String",
    keyPlaceholder: "e.g. KEY",
    sampleKey: "KEY",
    samplePlain: "HELP",
    note: "Hex bytes (safe printable form of the raw XOR bytes)",
    formula: "C = P ⊕ K",
  },
  hill: {
    badge: "Member 2 (Roll #02)",
    title: "Hill Cipher (2×2)",
    desc: "Encrypts letter pairs by multiplying them with a 2×2 key matrix, modulo 26.",
    keyLabel: "2×2 Key Matrix (4 numbers)",
    keyPlaceholder: "e.g. 3 3 2 5",
    sampleKey: "3 3 2 5",
    samplePlain: "HELP",
    note: "The key matrix must be invertible modulo 26.",
    formula: "C = K · P  (mod 26)",
  },
  columnar: {
    badge: "Member 3 (Roll #03)",
    title: "Columnar Transposition",
    desc: "Writes text row by row into a grid and reads the columns in the alphabetical order of the keyword's letters.",
    keyLabel: "Column Keyword",
    keyPlaceholder: "e.g. HACK",
    sampleKey: "HACK",
    samplePlain: "Geeks for Geeks",
    note: "The last row is padded with _ ; trailing _ is stripped on decryption.",
    formula: "Read columns in key-rank order",
  },
  caesar: {
    badge: "Member 4 (Roll #04)",
    title: "Caesar Shift Cipher",
    desc: "Shifts every letter by a fixed number of positions in the alphabet, wrapping around after Z.",
    keyLabel: "Shift Key (number)",
    keyPlaceholder: "e.g. 3",
    sampleKey: "3",
    samplePlain: "Attack at Dawn",
    note: "Only letters are shifted; spaces and symbols stay as they are.",
    formula: "C = (P + k) mod 26",
  },
  otp: {
    badge: "Member 5 (Roll #05)",
    title: "One-Time Pad (OTP)",
    desc: "Combines every character with a truly random key as long as the message. The key must never be reused.",
    keyLabel: "Pad Key (same length as the message)",
    keyPlaceholder: "e.g. XMCKL",
    sampleKey: "XMCKL",
    samplePlain: "HELLO",
    note: "Key length must equal the message length.",
    formula: "C = P ⊕ pad",
  },
};

// ---------- 2. NAKLI (DUMMY) CIPHER ----------
// Jab tak asli cipher plug nahi hota, yeh chalega.
const DUMMY = {
  encrypt(text, key) {
    return {
      output: [...text].reverse().join(""),
      trace: ["(Dummy) Text ulta kar diya.", "Asli cipher abhi plug nahi hua."],
    };
  },
  decrypt(text, key) {
    return {
      output: [...text].reverse().join(""),
      trace: ["(Dummy) Text wapas ulta kar diya."],
    };
  },
};

// Asli ciphers baad mein window.CIPHERS mein register honge
function getCipher(id) {
  return (window.CIPHERS && window.CIPHERS[id]) || DUMMY;
}

// ---------- 3. STATE (app abhi kis haal mein hai) ----------
let activeCipher = "columnar";
let mode = "encrypt";

const $ = (id) => document.getElementById(id);

// ---------- 4. SCREEN UPDATE KARNE WALE FUNCTIONS ----------
function updateCount() {
  $("char-count").textContent = $("input-text").value.length + " chars";
}

function clearResults() {
  $("output").textContent = "—";
  $("trace").textContent = "Run a cipher to see the steps here.";
  $("error").textContent = "";
}

function setMode(newMode) {
  mode = newMode;
  const enc = mode === "encrypt";

  $("mode-encrypt").classList.toggle("active", enc);
  $("mode-decrypt").classList.toggle("active", !enc);

  $("input-label").textContent = enc ? "Plaintext Input" : "Ciphertext Input";
  $("btn-run").textContent = enc ? "Run Encryption" : "Run Decryption";
  $("output-label").textContent = enc ? "Ciphertext Output" : "Recovered Plaintext";
  $("btn-swap").textContent = enc ? "Test Decrypt with Output →" : "Send Back to Encrypt →";
}

function loadSample() {
  const m = META[activeCipher];
  $("key").value = m.sampleKey;
  $("input-text").value = m.samplePlain;
  setMode("encrypt");
  clearResults();
  updateCount();
}

function selectCipher(id) {
  activeCipher = id;
  const m = META[id];

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.cipher === id);
  });

  $("member-badge").textContent = m.badge;
  $("cipher-title").textContent = m.title;
  $("cipher-desc").textContent = m.desc;
  $("key-label").textContent = m.keyLabel;
  $("key").placeholder = m.keyPlaceholder;
  $("output-note").textContent = m.note;
  $("trace-formula").textContent = m.formula;

  loadSample();
}

// ---------- 5. BUTTONS KA KAAM ----------
function run() {
  const key = $("key").value.trim();
  const text = $("input-text").value;
  $("error").textContent = "";

  if (!key) {
    $("error").textContent = "Please enter a key.";
    return;
  }
  if (!text) {
    $("error").textContent = "Please enter some text.";
    return;
  }

  try {
    const result = getCipher(activeCipher)[mode](text, key);
    $("output").textContent = result.output;
    $("trace").textContent = result.trace.join("\n");
  } catch (err) {
    $("error").textContent = err.message;
  }
}

async function copyOutput() {
  const out = $("output").textContent;
  if (out === "—") return;
  try {
    await navigator.clipboard.writeText(out);
    $("btn-copy").textContent = "Copied ✓";
    setTimeout(() => {
      $("btn-copy").textContent = "Copy";
    }, 1200);
  } catch (err) {
    $("error").textContent = "Copy failed. Select the output and press Ctrl+C.";
  }
}

function swap() {
  const out = $("output").textContent;
  if (out === "—") return;
  $("input-text").value = out;
  updateCount();
  setMode(mode === "encrypt" ? "decrypt" : "encrypt");
  run();
}

// ---------- 6. EVENTS JORNA ----------
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => selectCipher(tab.dataset.cipher));
});
$("mode-encrypt").addEventListener("click", () => setMode("encrypt"));
$("mode-decrypt").addEventListener("click", () => setMode("decrypt"));
$("btn-run").addEventListener("click", run);
$("btn-sample").addEventListener("click", loadSample);
$("btn-copy").addEventListener("click", copyOutput);
$("btn-swap").addEventListener("click", swap);
$("input-text").addEventListener("input", updateCount);

// ---------- 7. START ----------
selectCipher("columnar");