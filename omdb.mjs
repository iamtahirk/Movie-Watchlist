export const config = {
  path: '/api/movies',
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};

const validId = id => typeof id === 'string' && /^tt[0-9]{7,10}$/.test(id);
const error = status => Response.json({ error: 'Movie request failed' }, {
  status, headers: { 'Cache-Control': 'no-store' }
});

export default async function handler(request) {
  if (request.method !== 'GET') return error(405);
  const params = new URL(request.url).searchParams;
  if (params.size !== 1) return error(400);
  const [[field, raw]] = params;
  const value = raw.trim();
  if (field === 'i' ? !validId(value) :
      field !== 's' || !value || value.length > 100 || /[\x00-\x1F]/.test(value)) return error(400);

  // Accept the legacy export wrapper used by older static builds, if present.
  const setting = process.env.OMDB_API_KEY?.trim() || '';
  const key = setting.match(/^(?:export\s+default\s+)?['"]([a-zA-Z0-9]+)['"];?$/)?.[1] || setting;
  if (!key) return error(503);
  if (!/^[a-z0-9]+$/i.test(key)) {
    console.warn('OMDb configuration format error');
    return error(503);
  }
  const url = new URL('https://www.omdbapi.com/');
  url.searchParams.set(field, value);
  url.searchParams.set('apikey', key);
  try {
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(7000) });
    if (!response.ok) {
      console.warn('OMDb HTTP status', response.status);
      return error(502);
    }
    const data = await response.json();
    if (data.Response !== 'True') {
      if (data.Error === 'Movie not found!') return error(404);
      console.warn(/limit/i.test(data.Error) ? 'OMDb quota reached' :
        /key/i.test(data.Error) ? 'OMDb authentication error' : 'OMDb rejected query');
      return error(502);
    }
    let result;
    if (field === 's') {
      result = { ids: data.Search.map(movie => movie.imdbID).filter(validId).slice(0, 10) };
    } else {
      if (data.imdbID !== value) return error(502);
      result = { imdbID: value };
      for (const name of ['Title', 'Genre', 'Runtime', 'imdbRating', 'Poster', 'Plot']) {
        result[name] = typeof data[name] === 'string' ? data[name] : 'N/A';
      }
    }
    return Response.json(result, { headers: {
      'Cache-Control': 'public, max-age=300',
      'Netlify-CDN-Cache-Control': 'public, s-maxage=86400',
      'Netlify-Vary': 'query=s|i'
    } });
  } catch (failure) {
    console.warn(failure.name === 'TimeoutError' ? 'OMDb timeout' :
      failure.name === 'SyntaxError' ? 'OMDb invalid response' : 'OMDb connection failed');
    // Do not forward upstream URLs, credentials or exceptions.
    return error(502);
  }
}
