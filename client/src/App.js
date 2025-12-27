import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AssignmentList from './components/AssignmentList';
import AssignmentAttempt from './components/AssignmentAttempt';
import Login from './components/Login';
import Register from './components/Register';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import './styles/App.scss';
import './styles/ErrorBoundary.scss';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <div className="app">
            <header className="app__header">
              <h1 className="app__title">CipherSQLStudio</h1>
              <p className="app__subtitle">Practice SQL queries and master database skills</p>
            </header>
            <main className="app__main">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <AssignmentList />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/assignment/:id"
                  element={
                    <ProtectedRoute>
                      <AssignmentAttempt />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </main>
            <footer className="app__footer">
              <p>&copy; 2024 CipherSQLStudio. Built for learning SQL.</p>
            </footer>
          </div>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;

