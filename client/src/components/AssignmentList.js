import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { assignmentsAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';
import '../styles/AssignmentList.scss';

const AssignmentList = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchAssignments();
  }, []);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    if (urlParams.get('completed') === 'true') {
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 5000);
      window.history.replaceState({}, '', '/');
    }
  }, [location]);

  const isAssignmentCompleted = (assignmentId) => {
    const completedAssignments = JSON.parse(localStorage.getItem('completedAssignments') || '[]');
    return completedAssignments.includes(assignmentId);
  };

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const response = await assignmentsAPI.getAll();
      setAssignments(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load assignments. Please try again later.');
      console.error('Error fetching assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyClass = (difficulty) => {
    return `assignment-card__difficulty assignment-card__difficulty--${difficulty.toLowerCase()}`;
  };

  if (loading) {
    return (
      <div className="assignment-list">
        <LoadingSpinner message="Loading assignments..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="assignment-list">
        <div className="assignment-list__error">{error}</div>
        <button 
          className="assignment-list__retry-btn"
          onClick={fetchAssignments}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="assignment-list">
      <div className="assignment-list__header">
        <h2 className="assignment-list__title">Available Assignments</h2>
        <div className="assignment-list__user-info">
          <span className="assignment-list__username">Welcome, {user?.username}</span>
          <button className="assignment-list__logout-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
      {showSuccessMessage && (
        <div className="assignment-list__success-message">
          ✓ Assignment completed successfully!
        </div>
      )}
      {assignments.length === 0 ? (
        <div className="assignment-list__empty">
          No assignments available at the moment.
        </div>
      ) : (
        <div className="assignment-list__grid">
          {assignments.map((assignment) => (
            <div
              key={assignment._id}
              className={`assignment-card ${isAssignmentCompleted(assignment._id) ? 'assignment-card--completed' : ''}`}
              onClick={() => navigate(`/assignment/${assignment._id}`)}
            >
              <div className="assignment-card__header">
                <h3 className="assignment-card__title">{assignment.title}</h3>
                <div className="assignment-card__badges">
                  <span className={getDifficultyClass(assignment.difficulty)}>
                    {assignment.difficulty}
                  </span>
                  {isAssignmentCompleted(assignment._id) && (
                    <span className="assignment-card__completed-badge">
                      ✓ Completed
                    </span>
                  )}
                </div>
              </div>
              <p className="assignment-card__description">{assignment.description}</p>
              <div className="assignment-card__footer">
                <span className="assignment-card__date">
                  {new Date(assignment.createdAt).toLocaleDateString()}
                </span>
                <button className="assignment-card__button">
                  {isAssignmentCompleted(assignment._id) ? 'Review Assignment' : 'Start Assignment'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssignmentList;

