export function downloadFile(
  content,
  fileName,
  mimeType = "text/plain;charset=utf-8",
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();

  // free the memory, after the download has had a chance to start
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return {
    url: url,
    revokeURL(timeout = 1000) {
      // cleanup memory
      setTimeout(() => URL.revokeObjectURL(this.url), timeout);
    },
  };
}

export async function downloadFilePicker(
  content,
  fileName,
  mimeType = "text/plain",
) {
  // fallback: normal download
  if (!window.showSaveFilePicker) {
    downloadFile(content, fileName);
    return;
  }

  try {
    const handle = await window.showSaveFilePicker({
      suggestedName: fileName,
      types: [{ description: "Text file", accept: { [mimeType]: [".txt"] } }],
    });

    const writable = await handle.createWritable();
    await writable.write(content);
    await writable.close();
  } catch (err) {
    if (err.name !== "AbortError") {
      throw err; // AbortError = user cancelled
    }
  }
}

export async function uploadFile(accept = ".txt") {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;

    input.onchange = () => resolve(input.files[0] ?? null);
    input.oncancel = () => resolve(null); // not supported in older browsers

    input.click();
  }).then((file) => {
    if (file) {
      return file.text();
    } else {
      return "";
    }
  });
}
