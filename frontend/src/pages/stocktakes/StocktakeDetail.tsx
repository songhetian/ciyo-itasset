import React from 'react';
import {
  Card,
  Button,
  Space,
  Tag,
  Table,
  Spin,
  Descriptions,
  Tabs,
} from '@arco-design/web-react';
import { IconArrowLeft, IconScan, IconLock } from '@arco-design/web-react/icon';
import { useStocktakeById } from '../../hooks/useStocktakes';
import type { StocktakeItemStatus, StocktakeStatus } from '../../api/stocktake';
import { STOCKTAKE_STATUS_MAP, STOCKTAKE_ITEM_STATUS_MAP } from './StocktakeList';

const TabPane = Tabs.TabPane;

interface StocktakeDetailProps {
  id: string;
}

export function StocktakeDetail({ id }: StocktakeDetailProps) {
  const { data, isLoading } = useStocktakeById(id ? Number(id) : null);
  const stocktake = data?.data;
  const items = stocktake?.items || [];

  const handleBack = () => {
    window.history.back();
  };

  const itemColumns = [
    {
      title: '设备编号',
      dataIndex: 'deviceNo',
      width: 140,
    },
    {
      title: '设备名称',
      dataIndex: 'deviceName',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: StocktakeItemStatus) => {
        const info = STOCKTAKE_ITEM_STATUS_MAP[status];
        return info ? <Tag color={info.color}>{info.text}</Tag> : status;
      },
    },
    {
      title: '盘点时间',
      dataIndex: 'scannedAt',
      width: 180,
      render: (time: string | null) => time || '-',
    },
  ];

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin tip="加载中…" />
      </div>
    );
  }

  if (!stocktake) {
    return null;
  }

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<IconArrowLeft />} onClick={handleBack}>
            返回
          </Button>
          <h2 style={{ margin: 0 }}>{stocktake.name}</h2>
          <Tag color={STOCKTAKE_STATUS_MAP[stocktake.status]?.color || 'gray'}>
            {STOCKTAKE_STATUS_MAP[stocktake.status]?.text || stocktake.status}
          </Tag>
          <Space style={{ marginLeft: 'auto' }}>
            {(stocktake.status === 'pending' || stocktake.status === 'in_progress') && (
              <>
                <Button type="primary" icon={<IconScan />}>
                  扫码盘点
                </Button>
                <Button status="warning" icon={<IconLock />}>
                  关闭盘点
                </Button>
              </>
            )}
          </Space>
        </Space>
      </Card>

      <Card>
        <Tabs defaultActiveTab="info">
          <TabPane key="info" title="基本信息">
            <Descriptions
              column={2}
              title="盘点信息"
              data={[
                {
                  label: '盘点名称',
                  value: stocktake.name,
                },
                {
                  label: '部门',
                  value: stocktake.deptName || '-',
                },
                {
                  label: '负责人',
                  value: stocktake.managerName || '-',
                },
                {
                  label: '状态',
                  value: (
                    <Tag color={STOCKTAKE_STATUS_MAP[stocktake.status]?.color || 'gray'}>
                      {STOCKTAKE_STATUS_MAP[stocktake.status]?.text || stocktake.status}
                    </Tag>
                  ),
                },
                {
                  label: '开始日期',
                  value: stocktake.startDate || '-',
                },
                {
                  label: '结束日期',
                  value: stocktake.endDate || '-',
                },
                {
                  label: '创建时间',
                  value: stocktake.createdAt,
                },
                {
                  label: '更新时间',
                  value: stocktake.updatedAt,
                },
              ]}
            />
          </TabPane>
          <TabPane key="items" title={`盘点明细 (${items.length})`}>
            <Table
              columns={itemColumns}
              data={items}
              rowKey="id"
              pagination={false}
              scroll={{ y: 400 }}
            />
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
}

export default StocktakeDetail;
