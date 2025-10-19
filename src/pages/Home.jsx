import React, { useState } from 'react';
import AuthLayout from '../components/auth/AuthLayout';
import Login from '../components/auth/Login';
import Register from '../components/auth/Register';

const Home = () => {
  const [showRegister, setShowRegister] = useState(false);

  return (
    <AuthLayout>
      {showRegister ? (
        <Register onSwitchToLogin={() => setShowRegister(false)} />
      ) : (
        <Login onSwitchToRegister={() => setShowRegister(true)} />
      )}
    </AuthLayout>
  );
};

export default Home;