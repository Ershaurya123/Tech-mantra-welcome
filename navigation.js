const navigation = document.querySelector('#navigation');
document.querySelector('header').addEventListener('click', event => {
  if (event.target.closest('a')) bootstrap.Collapse.getInstance(navigation)?.hide();
});
navigation.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    bootstrap.Collapse.getInstance(navigation)?.hide();
    document.querySelector('.navbar-toggler').focus();
  }
});


if (location.protocol === 'https:' || location.protocol === 'http:') {
  document.querySelectorAll('[data-share]').forEach(link => {
    link.href = link.dataset.share + encodeURIComponent(location.origin + location.pathname);
  });
}
