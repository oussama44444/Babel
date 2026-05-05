
// Service to fetch videos from a Google Drive folder and track progress
import axios from 'axios';
import API_URL from '../params'

export async function fetchVideosFromDrive() {
  const apiUrl = `${API_URL}/api/video/list`;
  const response = await axios.get(apiUrl);
  // Map each file to include a playable link for backend streaming
  return response.data.map(file => ({
    ...file,
    playableLink: `${API_URL}/api/video/stream/${file.id}`,
  }));
}

/**
 * Fetch detailed video info (includes pdf_files and streaming URL if available)
 * Falls back to throwing an error if the backend requires auth and none is provided.
 */
export async function getVideoById(videoId) {
  const url = `${API_URL}/videos/${videoId}`;
  const token = localStorage.getItem('user_token');

  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(url, { headers });
  if (!res.ok) {
    // Let caller handle cases like 403/404; return null for non-authenticated fallback
    throw new Error(await res.text());
  }
  const json = await res.json();
  return json.data || json;
}

export function getVideoProgress(videoId) {
  //console.log(`Getting progress for video ID: ${videoId}`);
  //console.log(`Progress: ${Number(localStorage.getItem(`video-progress-${videoId}`)) || 0}`);
  return Number(localStorage.getItem(`video-progress-${videoId}`)) || 0;
}

export function setVideoProgress(videoId, progress) {
  localStorage.setItem(`video-progress-${videoId}`, progress);
}
export async function getFreeVideos(page = 1, limit = 10) {
  const url = `${API_URL}/videos/free-videos?page=${page}&limit=${limit}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

export async function getFreePdfs(page = 1, limit = 50) {
  const url = `${API_URL}/videos/free-pdfs?page=${page}&limit=${limit}`;
  const response = await fetch(url);
  //console.log("getFreePdfs response:", response);
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

// Public (no-auth) fetch for video details (for free/preview videos)
export async function getPublicVideoById(videoId) {
  const url = `${API_URL}/videos/public/${videoId}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(await res.text());
  const json = await res.json();
  return json.data || json;
}