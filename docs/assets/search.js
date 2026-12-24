const query = document.querySelector('#query');
const links = [...document.querySelectorAll('.rows a')];
query.addEventListener('input', () => {
  const term = query.value.trim().toLowerCase();
  for (const link of links) link.hidden = !link.textContent.toLowerCase().includes(term);
  document.querySelector('#empty').hidden = links.some(link => !link.hidden);
});
