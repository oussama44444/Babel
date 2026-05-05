import React, { createContext, useContext, useState } from 'react';
import { getFreeVideos, getFreePdfs } from '../services/videoService';
import { getAllVideos,editVideo,deleteVideo } from '../services/adminService';

export const VideoContext = createContext();
export const useVideo = () => useContext(VideoContext);

export const VideoProvider = ({ children }) => {
  const [videos, setVideos] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [freeVideos, setFreeVideos] = useState([]);
  const [freeVideosPagination, setFreeVideosPagination] = useState({});
  const [freePdfs, setFreePdfs] = useState([]);
  const [freePdfsPagination, setFreePdfsPagination] = useState({});

  const fetchFreeVideos = async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const res = await getFreeVideos(page, limit);
      //console.log('Fetched free videos:', res);
      setFreeVideos(res.data || []);
      setFreeVideosPagination(res.pagination || {});
      return res;
    } catch (err) {
      setError(err);
      return { videos: [], pagination: {} };
    } finally {
      setLoading(false);
    }
  };

  const fetchFreePdfs = async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const json = await getFreePdfs(page, limit);
      setFreePdfs(json.data || []);
      setFreePdfsPagination(json.pagination || {});
      return json;
    } catch (err) {
      setError(err);
      return { data: [], pagination: {} };
    } finally {
      setLoading(false);
    }
  };

  const fetchAllVideos = async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const res = await getAllVideos({ page, limit });
      setVideos(Array.isArray(res.data) ? res.data : res.data);
      setPagination(res.pagination || {});
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const editVideoHandler = async (id, updateData) => {
    setLoading(true);
    try {
      await editVideo(id, updateData);
      await fetchAllVideos();
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteVideoHandler = async (id) => {
    setLoading(true);
    try {
      await deleteVideo(id);
      await fetchAllVideos();
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <VideoContext.Provider value={{
      videos,
      pagination,
  freeVideos,
  freeVideosPagination,
  freePdfs,
  freePdfsPagination,
      loading,
      error,
      fetchAllVideos,
      fetchFreeVideos,
  fetchFreePdfs,
      editVideo: editVideoHandler,
      deleteVideo: deleteVideoHandler
    }}>
      {children}
    </VideoContext.Provider>
  );
};
