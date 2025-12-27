import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { assignmentsAPI, executeAPI, hintsAPI, attemptsAPI } from '../services/api';
import LoadingSpinner from './LoadingSpinner';
import '../styles/AssignmentAttempt.scss';

const AssignmentAttempt = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sqlQuery, setSqlQuery] = useState('');
  const [results, setResults] = useState(null);
  const [executing, setExecuting] = useState(false);
  const [hint, setHint] = useState(null);
  const [loadingHint, setLoadingHint] = useState(false);
  const [activeTab, setActiveTab] = useState('question');
  const [isCompleted, setIsCompleted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAssignment();
    const completedAssignments = JSON.parse(localStorage.getItem('completedAssignments') || '[]');
    setIsCompleted(completedAssignments.includes(id));
  }, [id]);

  const fetchAssignment = async () => {
    try {
      setLoading(true);
      const response = await assignmentsAPI.getById(id);
      setAssignment(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load assignment. Please try again.');
      console.error('Error fetching assignment:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExecute = async () => {
    if (!sqlQuery.trim()) {
      setResults({ success: false, error: 'Please enter a SQL query' });
      return;
    }

    // Basic client-side validation
    const trimmedQuery = sqlQuery.trim().toUpperCase();
    if (!trimmedQuery.startsWith('SELECT')) {
      setResults({ success: false, error: 'Only SELECT queries are allowed' });
      return;
    }

    setExecuting(true);
    setResults(null);

    try {
      const response = await executeAPI.executeQuery(sqlQuery, id);
      setResults(response.data);
      
      await attemptsAPI.saveAttempt(
        id,
        sqlQuery,
        response.data.success,
        response.data.success ? null : response.data.error,
        response.data.rowCount || 0
      );
    } catch (err) {
      const errorData = {
        success: false,
        error: err.response?.data?.error || 'Failed to execute query'
      };
      setResults(errorData);
      
      try {
        await attemptsAPI.saveAttempt(id, sqlQuery, false, errorData.error, 0);
      } catch (saveError) {
        console.error('Failed to save attempt:', saveError);
      }
    } finally {
      setExecuting(false);
    }
  };

  const handleGetHint = async () => {
    setLoadingHint(true);
    setHint(null);

    try {
      const response = await hintsAPI.getHint(id, sqlQuery);
      setHint(response.data.hint);
      setActiveTab('hint');
    } catch (err) {
      setHint(err.response?.data?.hint || 'Failed to generate hint. Please try again.');
      setActiveTab('hint');
    } finally {
      setLoadingHint(false);
    }
  };

  const handleSubmit = () => {
    if (!results || !results.success) {
      return;
    }

    setSubmitting(true);
    
    const completedAssignments = JSON.parse(localStorage.getItem('completedAssignments') || '[]');
    if (!completedAssignments.includes(id)) {
      completedAssignments.push(id);
      localStorage.setItem('completedAssignments', JSON.stringify(completedAssignments));
    }
    
    setIsCompleted(true);
    
    setTimeout(() => {
      navigate('/?completed=true');
    }, 1500);
  };

  if (loading) {
    return (
      <div className="assignment-attempt">
        <LoadingSpinner message="Loading assignment..." />
      </div>
    );
  }

  if (error || !assignment) {
    return (
      <div className="assignment-attempt">
        <div className="assignment-attempt__error">{error || 'Assignment not found'}</div>
        <button 
          className="assignment-attempt__back-btn"
          onClick={() => navigate('/')}
        >
          Back to Assignments
        </button>
      </div>
    );
  }

  return (
    <div className="assignment-attempt">
      <div className="assignment-attempt__header">
        <button 
          className="assignment-attempt__back-btn"
          onClick={() => navigate('/')}
        >
          ← Back
        </button>
        <h2 className="assignment-attempt__title">{assignment.title}</h2>
        <span className={`assignment-attempt__difficulty assignment-attempt__difficulty--${assignment.difficulty.toLowerCase()}`}>
          {assignment.difficulty}
        </span>
      </div>

      <div className="assignment-attempt__layout">
        <div className="assignment-attempt__left-panel">
          <div className="assignment-attempt__tabs">
            <button
              className={`assignment-attempt__tab ${activeTab === 'question' ? 'assignment-attempt__tab--active' : ''}`}
              onClick={() => setActiveTab('question')}
            >
              Question
            </button>
            <button
              className={`assignment-attempt__tab ${activeTab === 'data' ? 'assignment-attempt__tab--active' : ''}`}
              onClick={() => setActiveTab('data')}
            >
              Sample Data
            </button>
            <button
              className={`assignment-attempt__tab ${activeTab === 'hint' ? 'assignment-attempt__tab--active' : ''}`}
              onClick={() => setActiveTab('hint')}
            >
              Hint
            </button>
          </div>

          <div className="assignment-attempt__content">
            {activeTab === 'question' && (
              <div className="assignment-attempt__question">
                <h3>Question</h3>
                <p>{assignment.question}</p>
                {assignment.requirements && assignment.requirements.length > 0 && (
                  <div className="assignment-attempt__requirements">
                    <h4>Requirements:</h4>
                    <ul>
                      {assignment.requirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'data' && (
              <div className="assignment-attempt__data">
                <h3>Table Schemas & Sample Data</h3>
                {assignment.tableSchemas && assignment.tableSchemas.length > 0 ? (
                  assignment.tableSchemas.map((table, idx) => (
                    <div key={idx} className="assignment-attempt__table">
                      <h4>{table.tableName}</h4>
                      <div className="assignment-attempt__schema">
                        <strong>Schema:</strong>
                        <pre>{table.schema}</pre>
                      </div>
                      {table.sampleData && table.sampleData.length > 0 && (
                        <div className="assignment-attempt__sample-data">
                          <strong>Sample Data:</strong>
                          <div className="assignment-attempt__data-table">
                            <table>
                              <thead>
                                <tr>
                                  {Object.keys(table.sampleData[0]).map((key) => (
                                    <th key={key}>{key}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {table.sampleData.slice(0, 5).map((row, rowIdx) => (
                                  <tr key={rowIdx}>
                                    {Object.values(row).map((value, colIdx) => (
                                      <td key={colIdx}>{String(value)}</td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            {table.sampleData.length > 5 && (
                              <p className="assignment-attempt__data-note">
                                Showing first 5 rows of {table.sampleData.length} total rows
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p>No table schemas provided for this assignment.</p>
                )}
              </div>
            )}

            {activeTab === 'hint' && (
              <div className="assignment-attempt__hint">
                <h3>Hint</h3>
                {hint ? (
                  <div className="assignment-attempt__hint-content">
                    <p>{hint}</p>
                  </div>
                ) : (
                  <div className="assignment-attempt__hint-placeholder">
                    <p>Click "Get Hint" to receive guidance on solving this assignment.</p>
                    <p className="assignment-attempt__hint-note">
                      Hints provide guidance, not complete solutions. Use them to learn!
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="assignment-attempt__hint-button-container">
            <button
              className="assignment-attempt__hint-btn"
              onClick={handleGetHint}
              disabled={loadingHint}
            >
              {loadingHint ? 'Generating Hint...' : 'Get Hint'}
            </button>
          </div>
        </div>

        <div className="assignment-attempt__right-panel">
          <div className="assignment-attempt__editor-container">
            <div className="assignment-attempt__editor-header">
              <h3>SQL Editor</h3>
              <button
                className="assignment-attempt__execute-btn"
                onClick={handleExecute}
                disabled={executing}
              >
                {executing ? 'Executing...' : 'Execute Query'}
              </button>
            </div>
            <div className="assignment-attempt__editor">
              <Editor
                height="300px"
                defaultLanguage="sql"
                value={sqlQuery}
                onChange={(value) => setSqlQuery(value || '')}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  wordWrap: 'on',
                  automaticLayout: true,
                  scrollBeyondLastLine: false,
                  formatOnPaste: true,
                  formatOnType: true,
                }}
              />
            </div>
          </div>

          <div className="assignment-attempt__results-container">
            <h3>Results</h3>
            {results && (
              <div className="assignment-attempt__results">
                {results.success ? (
                  <div className="assignment-attempt__results-success">
                    <div className="assignment-attempt__results-header">
                      <span>Query executed successfully</span>
                      <span className="assignment-attempt__results-count">
                        {results.rowCount} row{results.rowCount !== 1 ? 's' : ''}
                      </span>
                    </div>
                    {results.rows && results.rows.length > 0 ? (
                      <div className="assignment-attempt__results-table">
                        <table>
                          <thead>
                            <tr>
                              {results.columns.map((col) => (
                                <th key={col}>{col}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {results.rows.map((row, idx) => (
                              <tr key={idx}>
                                {results.columns.map((col) => (
                                  <td key={col}>{String(row[col] ?? 'NULL')}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="assignment-attempt__results-empty">No rows returned</p>
                    )}
                    {results.success && !isCompleted && (
                      <div className="assignment-attempt__submit-container">
                        <button
                          className="assignment-attempt__submit-btn"
                          onClick={handleSubmit}
                          disabled={submitting}
                        >
                          {submitting ? 'Submitting...' : 'Submit Assignment'}
                        </button>
                      </div>
                    )}
                    {isCompleted && (
                      <div className="assignment-attempt__completed-badge">
                        <span className="assignment-attempt__completed-icon">✓</span>
                        <span>Assignment Completed!</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="assignment-attempt__results-error">
                    <strong>Error:</strong> {results.error}
                  </div>
                )}
              </div>
            )}
            {!results && (
              <div className="assignment-attempt__results-placeholder">
                Execute a query to see results here
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentAttempt;

