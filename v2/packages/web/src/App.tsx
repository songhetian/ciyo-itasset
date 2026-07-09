import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Layout from './layout'
import Dashboard from './pages/Dashboard'
import UserList from './pages/user/List'
import RoleList from './pages/role/List'
import { useAuthStore } from './store/auth'

function App() {
  const { token } = useAuthStore()

  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to="/" replace /> : <Login />} />
      <Route
        path="/*"
        element={token ? <Layout /> : <Navigate to="/login" replace />}
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="user" element={<UserList />} />
        <Route path="role" element={<RoleList />} />
      </Route>
    </Routes>
  )
}

export default App
