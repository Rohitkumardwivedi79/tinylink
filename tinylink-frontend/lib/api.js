const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function createLink(url, code) {
  const response = await fetch(`${API_URL}/api/links`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, code }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create link');
  }
  
  return response.json();
}

export async function getLinks() {
  const response = await fetch(`${API_URL}/api/links`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch links');
  }
  
  return response.json();
}

export async function getLink(code) {
  const response = await fetch(`${API_URL}/api/links/${code}`);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch link');
  }
  
  return response.json();
}

export async function deleteLink(code) {
  const response = await fetch(`${API_URL}/api/links/${code}`, {
    method: 'DELETE',
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to delete link');
  }
  
  return response.json();
}

export async function trackClick(code) {
  const response = await fetch(`${API_URL}/api/links/${code}/click`, {
    method: 'POST',
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to track click');
  }
  
  return response.json();
}