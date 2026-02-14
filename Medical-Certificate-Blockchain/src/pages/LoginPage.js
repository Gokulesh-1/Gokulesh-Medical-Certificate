import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const LoginPage = ({ users, onLogin }) => {
  const [role, setRole] = useState('patient'); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [licenseNumber, setLicenseNumber] = useState(''); 
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
  
    try {
      const response = await fetch('http://localhost:8001/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password,role })
      });
  
      const data = await response.json();
      console.log("**************DATA**********");
      console.log(data);
      console.log(response);
      console.log(response.ok);
      console.log(data.success);
      if (response.ok && data.success) {
        console.log("I AM IN HERE 1");
        onLogin(data.user); 
        if (data.user.role === 'patient') {
          console.log("I AM IN HERE 2");
          navigate('/patient-dashboard');
        } else if (data.user.role === 'doctor') {
          console.log("I AM IN HERE 3");
          navigate('/doctor-dashboard');
          console.log("NAVIGATION DONE");
        }
        console.log("ALL IFFS OVER");
      } else {
        console.log("I AM IN HERE 4");
        alert(data.message || 'Invalid email or password');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('An error occurred during login. Please try again later.');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>Login to MedCertichain</h2>
        <form className="auth-form" onSubmit={handleLogin}>
          <label>Select Role</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>
          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {role === 'doctor' && (
            <>
              <label>Medical License Number</label>
              <input
                type="text"
                placeholder="Enter your medical license number"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                required
              />
            </>
          )}
          <button type="submit" className="btn">Login</button>
        </form>
        <p>
          Don't have an account? <Link to="/register">Register here</Link>.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;