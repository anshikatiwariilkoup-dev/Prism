import katex from 'katex';
export function renderLatex(latex, displayMode = true) {
  try {
    return katex.renderToString(latex, { displayMode, throwOnError: false });
  } catch {
    return `<span>${latex}</span>`;
  }
}
