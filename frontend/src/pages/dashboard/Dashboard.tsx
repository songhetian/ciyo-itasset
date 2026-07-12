import React from 'react';
import {
  Grid,
  Card,
  Statistic,
  Space,
  Spin,
  Tag,
} from '@arco-design/web-react';
import {
  IconStorage,
  IconCheckCircle,
  IconExclamationCircle,
  IconStar,
  IconMinusCircle,
  IconTools,
} from '@arco-design/web-react/icon';
import { useStats } from '../../hooks/useStats';
import './Dashboard.less';

const { Row, Col } = Grid;

export function Dashboard() {
  const { data, isLoading } = useStats();
  const stats = data?.data;

  const deviceStatusItems = [
    { label: '库存中', value: stats?.deviceByStatus.in_stock || 0, color: 'blue', key: 'in_stock' },
    { label: '使用中', value: stats?.deviceByStatus.in_use || 0, color: 'green', key: 'in_use' },
    { label: '维修中', value: stats?.deviceByStatus.maintenance || 0, color: 'orange', key: 'maintenance' },
    { label: '已报废', value: stats?.deviceByStatus.scrapped || 0, color: 'red', key: 'scrapped' },
  ];

  return (
    <div className="dashboard-container">
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <h2 style={{ margin: 0 }}>数据中控</h2>

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <Spin tip="加载中…" />
          </div>
        ) : (
          <>
            <Row gutter={16}>
              <Col span={6}>
                <Card className="stat-card">
                  <Statistic
                    title={
                      <Space>
                        <IconStorage style={{ color: 'var(--color-primary-6)' }} />
                        设备总数
                      </Space>
                    }
                    value={stats?.deviceTotal || 0}
                    style={{ fontSize: 32 }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card className="stat-card">
                  <Statistic
                    title={
                      <Space>
                        <IconStar style={{ color: 'var(--color-warning-6)' }} />
                        配件总数
                      </Space>
                    }
                    value={stats?.accessoryTotal || 0}
                    style={{ fontSize: 32 }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card className="stat-card">
                  <Statistic
                    title={
                      <Space>
                        <IconMinusCircle style={{ color: 'var(--color-danger-6)' }} />
                        库存预警
                      </Space>
                    }
                    value={stats?.accessoryLowStock || 0}
                    style={{ fontSize: 32, color: 'var(--color-danger-6)' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card className="stat-card">
                  <Statistic
                    title={
                      <Space>
                        <IconExclamationCircle style={{ color: 'var(--color-warning-6)' }} />
                        待处理故障
                      </Space>
                    }
                    value={stats?.pendingFailures || 0}
                    style={{ fontSize: 32, color: 'var(--color-warning-6)' }}
                  />
                </Card>
              </Col>
            </Row>

            <Card title="设备状态分布" className="section-card">
              <Row gutter={16}>
                {deviceStatusItems.map((item) => (
                  <Col key={item.key} span={6}>
                    <Card className="inner-stat-card" bordered>
                      <Space direction="vertical" align="center" style={{ width: '100%' }}>
                        <Tag color={item.color} style={{ fontSize: 14, padding: '4px 12px' }}>
                          {item.label}
                        </Tag>
                        <div style={{ fontSize: 28, fontWeight: 600 }}>{item.value}</div>
                      </Space>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card>

            <Row gutter={16}>
              <Col span={8}>
                <Card className="stat-card">
                  <Statistic
                    title={
                      <Space>
                        <IconTools style={{ color: 'var(--color-success-6)' }} />
                        维修中
                      </Space>
                    }
                    value={stats?.processingMaintenance || 0}
                    style={{ fontSize: 28 }}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card className="stat-card">
                  <Statistic
                    title={
                      <Space>
                        <IconCheckCircle style={{ color: 'var(--color-primary-6)' }} />
                        近7天升级
                      </Space>
                    }
                    value={stats?.recentUpgrades7Days || 0}
                    style={{ fontSize: 28 }}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card className="stat-card">
                  <Statistic
                    title={
                      <Space>
                        <IconCheckCircle style={{ color: 'var(--color-success-6)' }} />
                        近30天升级
                      </Space>
                    }
                    value={stats?.recentUpgrades30Days || 0}
                    style={{ fontSize: 28 }}
                  />
                </Card>
              </Col>
            </Row>
          </>
        )}
      </Space>
    </div>
  );
}

export default Dashboard;
