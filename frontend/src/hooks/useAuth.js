import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../store/authSlice';

export function useAuth() {
  const { user, token, loading, error } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate  = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const isClient     = user?.role === 'client';
  const isFreelancer = user?.role === 'freelancer';
  const isAdmin      = user?.role === 'admin';

  return { user, token, loading, error, isClient, isFreelancer, isAdmin, logout: handleLogout };
}
