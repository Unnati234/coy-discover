async function request(url, options) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) {
    const error = new Error(body?.error || 'Request failed.');
    error.status = response.status;
    throw error;
  }
  return body;
}

export const getFeed = () => request('/feed');
export const getMatches = () => request('/matches');
export const sendSwipe = (profileId, action) =>
  request('/swipe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profileId, action }),
  });
