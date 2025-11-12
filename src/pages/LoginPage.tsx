import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import '../styles/login.css';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('director@buspark.ru');
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Пожалуйста, заполните все поля');
      return;
    }
    
    try {
      await login(email, password);
      navigate('/');
    } catch (error: any) {
      setError(error.message || 'Произошла ошибка при входе');
    }
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h1 className="login-title">Вход в систему</h1>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email <span className="required">*</span></label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="director@buspark.ru"
              className="form-control"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Пароль <span className="required">*</span></label>
            <div className="password-input-container">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-control"
                required
              />
              <button 
                type="button" 
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                <i className={`fa ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
              </button>
            </div>
          </div>
          
          <button type="submit" className="login-button">
            ВОЙТИ
          </button>
          
          <div className="login-help" style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
            <p>Для входа используйте:</p>
            <ul style={{ listStyleType: 'none', padding: 0 }}>
              <li>Директор: director@buspark.ru / password</li>
              <li>Водитель: driver@buspark.ru / password</li>
              <li>Механик: mechanic@buspark.ru / password</li>
            </ul>
          </div>
          
          <div className="register-link">
            <Link to="/register">Регистрация</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage; 