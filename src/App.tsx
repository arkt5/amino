import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './core/context/AuthContext.tsx';
import { LocaleProvider } from './core/context/LocaleContext.tsx';
import { CommunityFilterProvider } from './core/context/CommunityFilterContext.tsx';
import { ToastProvider } from './core/context/ToastContext.tsx';
import { AppRoutes } from './core/routes/AppRoutes.tsx';

export default function App() {
  return (
    <BrowserRouter>
      <LocaleProvider>
        <CommunityFilterProvider>
          <ToastProvider>
            <AuthProvider>
              <AppRoutes />
            </AuthProvider>
          </ToastProvider>
        </CommunityFilterProvider>
      </LocaleProvider>
    </BrowserRouter>
  );
}
