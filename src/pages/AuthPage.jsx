import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { userAPI } from '../services/api';

const initialRegisterState = {
  email: '',
  password: '',
  name: '',
  age: '',
  location: '',
};

const initialLoginState = {
  email: '',
  password: '',
};

const normalizeEmail = (value = '') => value.trim().toLowerCase();

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

const AuthPage = () => {
  const { login, showToast } = useApp();
  const [mode, setMode] = useState('login');
  const [loginForm, setLoginForm] = useState(initialLoginState);
  const [registerForm, setRegisterForm] = useState(initialRegisterState);
  const [loading, setLoading] = useState(false);

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    setRegisterForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const payload = {
        email: normalizeEmail(loginForm.email),
        password: loginForm.password,
      };

      const response = await userAPI.login(payload);
      login(response.data.data);
      showToast('Welcome back!');
    } catch (error) {
      showToast(getErrorMessage(error, 'Login failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...registerForm,
        email: normalizeEmail(registerForm.email),
        age: registerForm.age ? Number(registerForm.age) : undefined,
      };

      await userAPI.register(payload);
      setRegisterForm(initialRegisterState);
      setLoginForm({
        email: payload.email,
        password: registerForm.password,
      });
      setMode('login');
      showToast('Account created successfully. Please log in.');
    } catch (error) {
      showToast(getErrorMessage(error, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-hero">
        <p className="eyebrow">TripMate</p>
        <h1>Find people who want to explore the world the way you do.</h1>
        <p>
          Create trips, discover matching travelers, connect, and chat before your next
          adventure begins.
        </p>
      </div>

      <div className="auth-card">
        <div className="auth-switch">
          <button
            type="button"
            className={mode === 'login' ? 'active' : ''}
            onClick={() => setMode('login')}
          >
            Login
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'active' : ''}
            onClick={() => setMode('register')}
          >
            Register
          </button>
        </div>

        {mode === 'login' ? (
          <form className="auth-form" onSubmit={handleLogin}>
            <label>
              <span>Email</span>
              <input
                type="email"
                name="email"
                value={loginForm.email}
                onChange={handleLoginChange}
                placeholder="you@example.com"
                required
              />
            </label>

            <label>
              <span>Password</span>
              <input
                type="password"
                name="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                placeholder="Enter your password"
                required
              />
            </label>

            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleRegister}>
            <label>
              <span>Name</span>
              <input
                type="text"
                name="name"
                value={registerForm.name}
                onChange={handleRegisterChange}
                placeholder="Your full name"
              />
            </label>

            <label>
              <span>Email</span>
              <input
                type="email"
                name="email"
                value={registerForm.email}
                onChange={handleRegisterChange}
                placeholder="you@example.com"
                required
              />
            </label>

            <label>
              <span>Password</span>
              <input
                type="password"
                name="password"
                value={registerForm.password}
                onChange={handleRegisterChange}
                placeholder="At least 6 characters"
                minLength={6}
                required
              />
            </label>

            <div className="form-row two-col">
              <label>
                <span>Age</span>
                <input
                  type="number"
                  name="age"
                  value={registerForm.age}
                  onChange={handleRegisterChange}
                  placeholder="24"
                  min="18"
                  max="100"
                />
              </label>

              <label>
                <span>Location</span>
                <input
                  type="text"
                  name="location"
                  value={registerForm.location}
                  onChange={handleRegisterChange}
                  placeholder="Kolkata, India"
                />
              </label>
            </div>

            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
};

export default AuthPage;
