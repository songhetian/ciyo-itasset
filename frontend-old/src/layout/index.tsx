import { useState } from 'react'
import { Layout, Menu, Avatar, Dropdown, Typography } from '@arco-design/web-react'
import {
  Dashboard,
  Monitor,
  Box,
  Package,
  RefreshCw,
  FileWarning,
  Wrench,
  ClipboardList,
  ArrowRightLeft,
  FolderOpen,
  Logout,
  User,
  Settings
} from '@arco-design/web-react/es/icon'
import { store } from '@/store'

const { Header, Sider, Content } = Layout
const { Title } = Typography

interface LayoutProps {
  children: React.ReactNode
}

const menuItems: { key: string; icon?: React.ReactNode; label: string; type?: string }[] = [
  { key: '/', icon: <Dashboard />, label: '数据中控' },
  { key: '/device', icon: <Monitor />, label: '设备管理' },
  { key: '/accessory', icon: <Package />, label: '配件管理' },
  { key: '/allocation', icon: <ArrowRightLeft />, label: '分配管理' },
  { key: '/apply', icon: <ClipboardList />, label: '申请管理' },
  { key: '/failure', icon: <FileWarning />, label: '故障管理' },
  { key: '/maintenance', icon: <Wrench />, label: '维修管理' },
  { key: '/stocktake', icon: <RefreshCw />, label: '盘点管理' },
  { key: '/brand', icon: <Box />, label: '品牌管理' },
  { key: '/model', icon: <FolderOpen />, label: '型号管理' },
  { key: '/category', icon: <FolderOpen />, label: '分类管理' },
  { key: '/user', icon: <User />, label: '用户管理' },
]

export function AppLayout({ children }: LayoutProps) {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = store()

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === 'logout') {
      logout()
    }
  }

  const userMenu: { key: string; label: string; icon?: React.ReactNode; type?: string }[] = [
    { key: 'profile', label: '个人中心' },
    { key: 'settings', label: '系统设置', icon: <Settings /> },
    { type: 'divider' },
    { key: 'logout', label: '退出登录', icon: <Logout /> },
  ]

  return (
    <Layout className="arco-layout">
      <Sider
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
        style={{ height: '100vh', position: 'fixed', left: 0, top: 0 }}
      >
        <div className="arco-layout-sider-logo" style={{ padding: '16px', fontSize: '18px', fontWeight: 'bold', color: '#fff' }}>
          CIYO IT
        </div>
        <Menu
          mode="vertical"
          defaultSelectedKeys={['/']}
          items={menuItems}
          onClick={(e) => {
            window.location.href = e.key
          }}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 64 : 200, transition: 'margin-left 0.3s' }}>
        <Header style={{ padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title heading={5} style={{ margin: 0, color: '#fff' }}>
            IT资产管理系统
          </Title>
          <Dropdown droplist={userMenu} onClick={handleMenuClick}>
            <div style={{ display: 'flex', alignItems: 'center', color: '#fff', cursor: 'pointer' }}>
              <Avatar size={32} style={{ marginRight: 12 }}>
                {user?.nickName?.charAt(0) || 'U'}
              </Avatar>
              <span>{user?.nickName || '用户'}</span>
            </div>
          </Dropdown>
        </Header>
        <Content style={{ padding: '24px', minHeight: 'calc(100vh - 64px)', backgroundColor: '#f5f5f5' }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}