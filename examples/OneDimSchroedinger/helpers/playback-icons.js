function icon(path, ink, darkOutline) {
  return `<svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 16 16"
    fill="${ink}" stroke="light-dark(transparent, ${darkOutline})" stroke-width=".9" stroke-linejoin="round"><path d="${path}"/></svg>`;
}

export const playbackIcons = {
  play: icon('M4 2v12l10-6z', '#176137', '#94cda9'),
  pause: icon('M3 2h4v12H3z M9 2h4v12H9z', '#c2580d', '#ffc089'),
  stop: icon('M2.5 2.5h11v11h-11z', '#821d40', '#e7a2b9')
};
