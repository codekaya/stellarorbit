if (new URLSearchParams(location.search).get('world') === 'demo') {
  void import('./world/demo');
} else {
  void import('./game/main');
}
