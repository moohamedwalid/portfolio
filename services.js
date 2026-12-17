// Client logo walls for the service pages.
// Every wall is driven by data/services.json: add { "name": "...", "logo": "img/clients/....svg" }
// to a service's array and the wall fills in. An empty array leaves the wall empty on purpose.
(() => {
  const wall = document.getElementById('clientWall');
  const key = document.body.dataset.service;
  if (!wall || !key) return;

  fetch('data/services.json', { cache: 'no-cache' })
    .then(res => (res.ok ? res.json() : {}))
    .then(data => {
      const clients = Array.isArray(data[key]) ? data[key] : [];
      const frag = document.createDocumentFragment();
      clients.forEach(client => {
        if (!client || !client.logo) return;
        const li = document.createElement('li');
        const img = document.createElement('img');
        img.src = client.logo;
        img.alt = client.name || '';
        img.loading = 'lazy';
        img.decoding = 'async';
        li.appendChild(img);
        frag.appendChild(li);
      });
      wall.appendChild(frag);
    })
    .catch(() => {
      // No data file yet: the wall stays empty rather than showing a broken grid.
    });
})();
