import { useState, useRef, useEffect, useCallback } from 'react';
import api from '../services/api';
import axios from 'axios';

export function useGenerateStudy() {
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error' | 'cancelled'
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  
  const abortControllerRef = useRef(null);

  // Clean up any pending request on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const generate = useCallback(async (text) => {
    // 1. Cancel previous pending request to prevent stale overwrite
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // 2. Initialize a new AbortController
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus('loading');
    setError(null);
    setData(null);

    try {
      const response = await api.post('/api/generate', { text }, {
        signal: controller.signal
      });

      // Confirm this request is still current
      if (controller.signal.aborted) return;

      if (response.data?.success) {
        setData(response.data.data);
        setStatus('success');
      } else {
        throw new Error(response.data?.error || 'Failed to generate study materials.');
      }
    } catch (err) {
      // Return early if this request was deliberately aborted/cancelled
      if (axios.isCancel(err) || err.name === 'CanceledError' || controller.signal.aborted) {
        setStatus('cancelled');
        return;
      }

      console.error("useGenerateStudy Error Details:", err);
      
      let errMsg = 'Failed to connect to the server. Please check your internet connection.';
      
      if (err.response) {
        // Backend returned a specific error response (e.g. 429, 422, 500)
        errMsg = err.response.data?.error || `Server Error (HTTP ${err.response.status})`;
      } else if (err.code === 'ECONNABORTED') {
        errMsg = 'The connection timed out. Please try again with shorter text.';
      } else if (err.message) {
        errMsg = err.message;
      }
      
      setError(errMsg);
      setStatus('error');
    } finally {
      // Clear reference if it's the current one
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }, []);

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setStatus('cancelled');
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setError(null);
    setData(null);
  }, []);

  return {
    status,
    error,
    data,
    generate,
    cancel,
    reset
  };
}
