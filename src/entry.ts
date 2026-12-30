// Keep the conversation player and its stylesheet out of the case bundle.
if (new URLSearchParams(location.search).get('study') === 'joke') {
  document.title = 'Unspoken Geometry · The missed joke';
  void import('./main');
} else {
  const entry = '/platform/play.mjs';
  void import(/* @vite-ignore */ entry).catch(() => {
    document.getElementById('root')!.textContent = 'Could not open the case. Reload to try again.';
  });
}
