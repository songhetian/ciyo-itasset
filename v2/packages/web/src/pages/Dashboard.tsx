import { Card, Statistic, Grid, Space } from '@arco-design/web-react'
import { IconUser, IconDesktop, IconExclamation, IconCommand } from '@arco-design/web-react/icon'

export default function Dashboard() {
  const stats = [
    { title: '设备总数', value: '1,286', icon: <IconDesktop />, color: 'var(--color-primary-6)' },
    { title: '用户总数', value: '128', icon: <IconUser />, color: 'var(--color-success-6)' },
    { title: '待处理故障', value: '12', icon: <IconExclamation />, color: 'var(--color-warning-6)' },
    { title: '维修中', value: '5', icon: <IconCommand />, color: 'var(--color-danger-6)' }
  ]

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Grid.Row gutter={16}>
        {stats.map(stat => (
          <Grid.Col span={6} key={stat.title}>
            <Card bordered={false}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    color: stat.color,
                    backgroundColor: `${stat.color}15`
                  }}
                >
                  {stat.icon}
                </div>
                <Statistic title={stat.title} value={stat.value} />
              </div>
            </Card>
          </Grid.Col>
        ))}
      </Grid.Row>
      <Card title="欢迎使用 CIYO IT资产管理系统" bordered={false}>
        <p style={{ color: 'var(--color-text-3)' }}>
          系统正在重构中，当前已完成：用户管理、角色权限、认证登录等基础模块。
        </p>
      </Card>
    </Space>
  )
}
