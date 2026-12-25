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

[Request an OMDb API key](https://www.omdbapi.com/apikey.aspx), then create `js/apikey.js` with a default export.

```js
export default 'YOUR_OMDB_API_KEY'
```

Start a local server with Node.js installed.

```sh
npx serve .
```

Open the local URL printed in the terminal. The key file is ignored by Git, but anything served to the browser is visible to visitors. Keep the key on the server for public deployments.

**Built with** HTML, CSS, JavaScript modules, Fetch and the Web Storage API.

## Credits

A solo project from the [Scrimba Frontend Developer Career Path](https://scrimba.com/learn/frontend), suggested by [Bob Ziroll](https://github.com/bobziroll).
