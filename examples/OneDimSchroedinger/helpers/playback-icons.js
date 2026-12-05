function icon(path) {
  return `<svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="${path}"/></svg>`;
}

export const playbackIcons = {
  play: icon('M4 2v12l10-6z'),
  pause: icon('M3 2h4v12H3z M9 2h4v12H9z'),
  stop: icon('M2.5 2.5h11v11h-11z')
};
