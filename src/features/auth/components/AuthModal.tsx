import React, { useState } from 'react';
import { LoginForm } from './LoginForm.tsx';
import { RegisterForm } from './RegisterForm.tsx';

interface AuthModalProps {
  initialMode?: 'login' | 'register';
  onSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ initialMode = 'login', onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  return (
    <div className="w-full max-w-md px-6 py-8 flex flex-col items-center">
      {/* Amino Brand Logo */}
      <div className="mb-8 select-none">
        <h1 className="text-[52px] font-extrabold tracking-tight text-white font-sans drop-shadow-sm text-center leading-none" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
          Amino
        </h1>
      </div>

      {mode === 'login' ? (
        <LoginForm
          onSuccess={onSuccess}
          onSwitchToRegister={() => setMode('register')}
        />
      ) : (
        <RegisterForm
          onSuccess={onSuccess}
          onSwitchToLogin={() => setMode('login')}
        />
      )}
    </div>
  );
};
