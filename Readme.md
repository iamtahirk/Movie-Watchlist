# Movie Watchlist

[Search for a film](https://letssearchmovies.netlify.app/)

Search by title, compare films and keep a shortlist for later. The watchlist stays in the same browser between visits.

![Movie Watchlist showing search results for Interstellar](movie-watchlist.jpg)

## How it works

- Search results show the poster, IMDb rating, running time, genre and plot when available.
- Add a film from the results, then open **My Watchlist** to see or remove saved titles.
- The app stores IMDb IDs in `localStorage` and fetches film details from [OMDb](https://www.omdbapi.com/) when you revisit the list. Clearing site data removes the list.

## Run locally

Clone the project and open its folder.

```sh
git clone https://github.com/iamtahirk/Movie-Watchlist.git
cd Movie-Watchlist
```

Use Node.js 22 or newer. [Request an OMDb key](https://www.omdbapi.com/apikey.aspx) and put it in an untracked local `.env` file as `OMDB_API_KEY=your_key`. Never put it in a browser script.

```sh
node build.mjs
npx netlify-cli dev
```

Open the local URL printed by Netlify Dev. The build regenerates `watchlist-public/` and `generated-functions/`. Keep your source files outside these output folders.

## Deployment

Set `OMDB_API_KEY` in the Netlify project with Functions access. The browser calls `/api/movies` with a title or IMDb ID. The function validates the request, contacts OMDb and returns only the fields the UI needs. Successful responses can be cached for five minutes in the browser and one day at the CDN. The endpoint limits each IP to 60 requests per minute. A title search may request up to ten additional film records.

**Built with** HTML, CSS, JavaScript modules, Fetch and the Web Storage API.

## Credits

A solo project from the [Scrimba Frontend Developer Career Path](https://scrimba.com/learn/frontend), suggested by [Bob Ziroll](https://github.com/bobziroll).
