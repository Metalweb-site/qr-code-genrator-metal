const urlInput = document.getElementById("urlInput");
const qrColor = document.getElementById("qrColor");
const bgColor = document.getElementById("bgColor");
const logoInput = document.getElementById("logoInput");
const generateBtn = document.getElementById("generateBtn");
const clearBtn = document.getElementById("clearBtn");
const downloadPngBtn = document.getElementById("downloadPngBtn");
const downloadSvgBtn = document.getElementById("downloadSvgBtn");
const qrBox = document.getElementById("qrBox");
const errorText = document.getElementById("errorText");
const statusPill = document.getElementById("statusPill");

let qrCode = null;
let logoDataUrl = "";

function normalizeUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function setDownloadState(enabled) {
  downloadPngBtn.disabled = !enabled;
  downloadSvgBtn.disabled = !enabled;
}

function showEmptyState() {
  qrBox.innerHTML = `
    <div class="empty-state">
      <div class="mini-qr"></div>
      <p>Your QR preview will appear here</p>
    </div>
  `;
}

function generateQr() {
  const finalUrl = normalizeUrl(urlInput.value);

  if (!isValidUrl(finalUrl)) {
    errorText.textContent = "Please enter a valid link.";
    statusPill.textContent = "Invalid";
    statusPill.style.color = "#fecdd3";
    statusPill.style.background = "rgba(244, 63, 94, 0.12)";
    setDownloadState(false);
    return;
  }

  errorText.textContent = "";
  statusPill.textContent = "Generated";
  statusPill.style.color = "#86efac";
  statusPill.style.background = "rgba(34, 197, 94, 0.12)";
  qrBox.innerHTML = "";

  qrCode = new QRCodeStyling({
    width: 300,
    height: 300,
    type: "canvas",
    data: finalUrl,
    image: logoDataUrl || undefined,
    margin: 12,
    qrOptions: {
      errorCorrectionLevel: "H"
    },
    dotsOptions: {
      color: qrColor.value,
      type: "rounded"
    },
    backgroundOptions: {
      color: bgColor.value
    },
    cornersSquareOptions: {
      color: qrColor.value,
      type: "extra-rounded"
    },
    cornersDotOptions: {
      color: qrColor.value,
      type: "dot"
    },
    imageOptions: {
      crossOrigin: "anonymous",
      margin: 8,
      imageSize: 0.32
    }
  });

  qrCode.append(qrBox);
  urlInput.value = finalUrl;
  setDownloadState(true);
}

logoInput.addEventListener("change", () => {
  const file = logoInput.files[0];
  if (!file) {
    logoDataUrl = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    logoDataUrl = reader.result;
    if (qrCode) generateQr();
  };
  reader.readAsDataURL(file);
});

generateBtn.addEventListener("click", generateQr);

urlInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") generateQr();
});

qrColor.addEventListener("input", () => {
  if (qrCode) generateQr();
});

bgColor.addEventListener("input", () => {
  if (qrCode) generateQr();
});

downloadPngBtn.addEventListener("click", () => {
  if (qrCode) qrCode.download({ name: "qr-code", extension: "png" });
});

downloadSvgBtn.addEventListener("click", () => {
  if (qrCode) qrCode.download({ name: "qr-code", extension: "svg" });
});

clearBtn.addEventListener("click", () => {
  urlInput.value = "";
  logoInput.value = "";
  logoDataUrl = "";
  qrCode = null;
  errorText.textContent = "";
  statusPill.textContent = "Ready";
  showEmptyState();
  setDownloadState(false);
});
