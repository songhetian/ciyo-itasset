import { useQuery } from '@tanstack/react-query'
import { Card, Typography, Layout, Statistic } from '@arco-design/web-react'
import ReactECharts from 'echarts-for-react'
import { getStats } from '@/api/stats'
import {
  Monitor,
  Package,
  ArrowRightLeft,
  FileWarning,
  Wrench,
  ClipboardList
} from '@arco-design/web-react/es/icon'

const { Title } = Typography
const { Row, Col } = Layout

export function DashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: getStats
  })

  if (isLoading) {
    return <div style={{ textAlign: 'center', padding: '100px' }}>加载中...</div>
  }

  const statCards = [
    {
      title: '设备总数',
      value: stats?.totalDevices || 0,
      icon: <Monitor />,
      color: '#165DFF'
    },
    {
      title: '配件总数',
      value: stats?.totalAccessories || 0,
      icon: <Package />,
      color: '#00B42A'
    },
    {
      title: '分配记录',
      value: stats?.totalAllocations || 0,
      icon: <ArrowRightLeft />,
      color: '#722ED1'
    },
    {
      title: '待处理故障',
      value: stats?.pendingFailures || 0,
      icon: <FileWarning />,
      color: '#F56C6C'
    },
    {
      title: '进行中维修',
      value: stats?.pendingMaintenances || 0,
      icon: <Wrench />,
      color: '#FA8C16'
    },
    {
      title: '待审批申请',
      value: stats?.pendingApplies || 0,
      icon: <ClipboardList />,
      color: '#13C2C2'
    }
  ]

  return (
    <div>
      <Title heading={4} style={{ marginBottom: 24 }}>数据中控</Title>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {statCards.map((card, index) => (
          <Col span={4} key={index}>
            <Card hoverable>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ color: '#888', fontSize: 14, marginBottom: 8 }}>{card.title}</p>
                  <Statistic value={card.value} style={{ fontSize: 28, fontWeight: 'bold', color: card.color }} />
                </div>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    backgroundColor: `${card.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <span style={{ color: card.color, fontSize: 24 }}>{card.icon}</span>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Card title="设备状态分布">
            <ReactECharts
              option={{
                tooltip: { trigger: 'item' },
                legend: { bottom: 0 },
                series: [
                  {
                    type: 'pie',
                    radius: ['40%', '70%'],
                    avoidLabelOverlap: false,
                    itemStyle: { borderRadius: 10 },
                    label: { show: false },
                    emphasis: { label: { show: true, fontSize: 18, fontWeight: 'bold' } },
                    data: stats?.deviceByStatus?.map((item: { status: string; count: number }) => ({
                      name: item.status,
                      value: item.count
                    })) || []
                  }
                ]
              }}
              style={{ height: 300 }}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="设备分类分布">
            <ReactECharts
              option={{
                tooltip: { trigger: 'axis' },
                grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
                xAxis: { type: 'category', data: stats?.deviceByCategory?.map((item: { category: string }) => item.category) || [] },
                yAxis: { type: 'value' },
                series: [
                  {
                    type: 'bar',
                    data: stats?.deviceByCategory?.map((item: { count: number }) => item.count) || [],
                    itemStyle: { borderRadius: [4, 4, 0, 0] }
                  }
                ]
              }}
              style={{ height: 300 }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card title="故障趋势">
            <ReactECharts
              option={{
                tooltip: { trigger: 'axis' },
                grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
                xAxis: { type: 'category', data: stats?.failureTrend?.map((item: { date: string }) => item.date) || [] },
                yAxis: { type: 'value' },
                series: [
                  {
                    type: 'line',
                    data: stats?.failureTrend?.map((item: { count: number }) => item.count) || [],
                    smooth: true,
                    symbol: 'circle',
                    lineStyle: { width: 3 },
                    areaStyle: { opacity: 0.1 }
                  }
                ]
              }}
              style={{ height: 300 }}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="维修趋势">
            <ReactECharts
              option={{
                tooltip: { trigger: 'axis' },
                grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
                xAxis: { type: 'category', data: stats?.maintenanceTrend?.map((item: { date: string }) => item.date) || [] },
                yAxis: { type: 'value' },
                series: [
                  {
                    type: 'line',
                    data: stats?.maintenanceTrend?.map((item: { count: number }) => item.count) || [],
                    smooth: true,
                    symbol: 'circle',
                    lineStyle: { width: 3, color: '#00B42A' },
                    itemStyle: { color: '#00B42A' },
                    areaStyle: { opacity: 0.1, color: '#00B42A' }
                  }
                ]
              }}
              style={{ height: 300 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}