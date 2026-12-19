export function downloadBlobFile(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(objectUrl);
}

export function downloadTextFile(params: {
  readonly content: string;
  readonly filename: string;
  readonly mimeType: string;
}): void {
  const blob = new Blob([params.content], { type: params.mimeType });
  downloadBlobFile(blob, params.filename);
}
