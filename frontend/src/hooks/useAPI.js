import { useState, useEffect, useCallback } from 'react';
import { assignmentAPI, queryAPI, dashboardAPI } from '../utils/api';

// Hook for managing assignments
export const useAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAssignments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await assignmentAPI.getAll();
      setAssignments(response.data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch assignments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  return {
    assignments,
    loading,
    error,
    refetch: fetchAssignments
  };
};

// Hook for managing single assignment
export const useAssignment = (assignmentId) => {
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAssignment = useCallback(async () => {
    if (!assignmentId) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await assignmentAPI.getById(assignmentId);
      setAssignment(response.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch assignment');
    } finally {
      setLoading(false);
    }
  }, [assignmentId]);

  useEffect(() => {
    fetchAssignment();
  }, [fetchAssignment]);

  return {
    assignment,
    loading,
    error,
    refetch: fetchAssignment
  };
};

// Hook for query execution
export const useQueryExecution = () => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const executeQuery = useCallback(async (query, assignmentId) => {
    try {
      setLoading(true);
      setError(null);
      setResult(null);
      
      const response = await queryAPI.execute({ query, assignmentId });
      setResult(response.data);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.details || err.message || 'Query execution failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResult = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return {
    result,
    loading,
    error,
    executeQuery,
    clearResult
  };
};

// Hook for LLM hints
export const useHints = () => {
  const [hint, setHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getHint = useCallback(async (question, userQuery = '', errorMessage = '') => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await queryAPI.getHint({
        question,
        userQuery,
        errorMessage
      });
      
      setHint(response.data.hint);
      return response.data.hint;
    } catch (err) {
      const errorMessage = err.response?.data?.details || err.message || 'Failed to get hint';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearHint = useCallback(() => {
    setHint('');
    setError(null);
  }, []);

  return {
    hint,
    loading,
    error,
    getHint,
    clearHint
  };
};

// Hook for user progress
export const useUserProgress = (assignmentId) => {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProgress = useCallback(async () => {
    if (!assignmentId) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await assignmentAPI.getProgress(assignmentId);
      setProgress(response.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch progress');
    } finally {
      setLoading(false);
    }
  }, [assignmentId]);

  const saveProgress = useCallback(async (sqlQuery, success = false, error = null, executionTime = null, queryResult = null) => {
    try {
      console.log('Attempting to save progress:', { sqlQuery, success, error, executionTime });
      const response = await assignmentAPI.saveProgress({
        assignmentId,
        sqlQuery,
        success,
        error,
        executionTime,
        queryResult
      });
      
      console.log('Progress saved successfully:', response);
      
      // Show completion message if assignment was completed
      if (response.data?.isCompleted) {
        console.log('Assignment completed!');
      }
      
      // Update local progress
      setProgress(prev => ({
        ...prev,
        sqlQuery,
        lastAttempt: new Date().toISOString(),
        attemptCount: (prev?.attemptCount || 0) + 1,
        isCompleted: response.data?.isCompleted || prev?.isCompleted
      }));
    } catch (err) {
      console.error('Failed to save progress:', err);
    }
  }, [assignmentId]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  return {
    progress,
    loading,
    error,
    saveProgress,
    refetch: fetchProgress
  };
};

// Hook for user dashboard
export const useDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getDashboard();
      setDashboard(response.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return {
    dashboard,
    loading,
    error,
    refetch: fetchDashboard
  };
};

// Hook for local storage
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue];
};