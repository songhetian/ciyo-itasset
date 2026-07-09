import { Layout, Menu, Dropdown, Avatar } from '@arco-design/web-react'
import {
  IconDashboard,
  IconUser,
  IconSafe,
  IconPoweroff
} from '@arco-design/web-react/icon'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'

const { Sider, Header, Content } = Layout
const MenuItem = Menu.Item

export default function AppLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const userInfo = useAuthStore(state => state.userInfo)
  const logout = useAuthStore(state => state.logout)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const menuItems = [
    { key: '/dashboard', icon: <IconDashboard />, label: '数据中控' },
    { key: '/user', icon: <IconUser />, label: '用户管理' },
    { key: '/role', icon: <IconSafe />, label: '角色权限' }
  ]

  const droplist = (
    <Menu>
      <MenuItem key="logout" onClick={handleLogout}>
        <IconPoweroff /> 退出登录
      </MenuItem>
    </Menu>
  )

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={220}
        style={{ backgroundColor: 'var(--color-bg-2)' }}
      >
        <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 18 }}>
          CIYO IT资产
        </div>
        <Menu
          style={{ width: '100%' }}
          selectedKeys={[location.pathname]}
          onClickMenuItem={(key) => navigate(key)}
        >
          {menuItems.map(item => (
            <MenuItem key={item.key}>
              {item.icon}
              {item.label}
            </MenuItem>
          ))}
        </Menu>
      </Sider>
      <Layout>
        <Header
          style={{
            backgroundColor: 'var(--color-bg-2)',
            borderBottom: '1px solid var(--color-border-2)',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end'
          }}
        >
          <Dropdown droplist={droplist} position="br">
            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar size={32} style={{ backgroundColor: 'var(--color-primary-6)' }}>
                {userInfo?.nickName?.[0] || 'U'}
              </Avatar>
              <span>{userInfo?.nickName || userInfo?.userName || '用户'}</span>
            </div>
          </Dropdown>
        </Header>
        <Content style={{ padding: 24, backgroundColor: 'var(--color-bg-1)' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
