const get = id => document.getElementById(id);
const form = get('searchmovies');
const container = get('moviescontainer');
const empty = get(form ? 'initialmsg' : 'emptymsgcontainer');
let current;

function saved() {
  try {
    const ids = JSON.parse(localStorage.getItem('movieIDs') || '[]');
    return [...new Set(ids.filter(id => /^tt[0-9]{7,10}$/.test(id)))];
  } catch { return []; }
}

async function lookup(params, signal) {
  const response = await fetch('/api/movies?' + new URLSearchParams(params), { signal });
  if (!response.ok) throw new Error(response.status === 404 ? 'No matches. Try another title.' :
    response.status === 429 ? 'Too many requests. Please wait a minute.' : 'Unable to load movies. Please try again.');
  return response.json();
}

function card(movie) {
  const el = document.createElement('div');
  el.className = 'movie-block';
  // Only static markup enters the template. API values are assigned as text.
  el.innerHTML = `<div class="movie-poster"><img width="120" height="180" style="width:120px;height:180px"></div>
    <div class="movie-info">
      <div class="movie-title"><h2></h2><div class="rating">
        <img src="./images/star-icon.png" alt="star" width="15" height="15">
        <span class="rating-value"></span></div></div>
      <div class="runtime-genre"><div class="runtime"><span class="runtime-value"></span></div>
        <div class="genre"><span class="genre-value"></span></div><div class="addwatchlist"></div></div>
      <div class="movie-description setwidthplot"><p></p></div>
    </div>`;
  const find = selector => el.querySelector(selector);
  const img = find('img');
  img.alt = movie.Title;
  img.src = movie.Poster.startsWith('https://') ? movie.Poster : './images/poster.png';
  find('h2').textContent = movie.Title;
  find('.rating-value').textContent = movie.imdbRating;
  find('.runtime-value').textContent = movie.Runtime;
  find('.genre-value').textContent = movie.Genre;
  find('p').textContent = movie.Plot === 'N/A' ? 'Plot unavailable' : movie.Plot;
  const action = find('.addwatchlist');
  const added = () => { action.innerHTML = '<img src="./images/checked.png" width="16" height="16" alt=""> Added'; };
  if (form && saved().includes(movie.imdbID)) added();
  else {
    const button = document.createElement('button');
    button.className = 'add-watchlist';
    button.innerHTML = form ? '<img src="./images/add-icon.png" width="16" height="16" alt="">Watchlist' :
      '<img src="./images/remove-icon.png" width="16" height="16" alt="">Remove';
    button.onclick = () => {
      const ids = new Set(saved());
      if (form) ids.add(movie.imdbID);
      else ids.delete(movie.imdbID);
      try { localStorage.setItem('movieIDs', JSON.stringify([...ids])); }
      catch { button.textContent = 'Storage unavailable'; return; }
      if (form) added();
      else {
        el.remove();
        if (!ids.size) empty.classList.remove('hideme');
      }
    };
    action.append(button);
  }
  return el;
}

async function show(title) {
  current?.abort();
  current = new AbortController();
  const { signal } = current;
  empty.classList.add('hideme');
  container.classList.remove('hideme');
  container.replaceChildren();
  get('errormsg')?.classList.add('hideme');
  try {
    if (form && !title) throw new Error('Please enter a movie title.');
    const ids = form ? (await lookup({ s: title }, signal)).ids : saved();
    if (!ids.length) { empty.classList.remove('hideme'); return; }
    const results = await Promise.allSettled(ids.map(i => lookup({ i }, signal)));
    if (signal.aborted) return;
    for (const result of results) {
      if (result.status === 'fulfilled') container.append(card(result.value));
    }
    const failed = results.find(result => result.status === 'rejected');
    if (failed) throw failed.reason;
  } catch (err) {
    if (signal.aborted) return;
    const message = err.message || 'Unable to load movies.';
    if (form && !container.children.length) {
      get('displayerror').textContent = message;
      get('errormsg').classList.remove('hideme');
      container.classList.add('hideme');
    } else container.append(document.createTextNode(message));
  }
}

if (form) {
  get('movieinput').maxLength = 100;
  form.onsubmit = event => {
    event.preventDefault();
    show(get('movieinput').value.trim());
    form.reset();
  };
} else show();
