export const set_api_key = async (data: string) => {
  return fetch('/api/user/set_api_key', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: data,
  });
}; 