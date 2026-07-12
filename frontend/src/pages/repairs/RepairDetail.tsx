import React from 'react';
import {
  Card,
  Button,
  Space,
  Tag,
  Descriptions,
  Spin,
  Tabs,
} from '@arco-design/web-react';
import { IconArrowLeft } from '@arco-design/web-react/icon';
import { useRepairById } from '../../hooks/useRepairs';
import type { RepairStatus } from '../../api/repair';
import { REPAIR_STATUS_MAP } from './RepairList';

const TabPane = Tabs.TabPane;

interface RepairDetailProps {
  id: string;
}

export function RepairDetail({ id }: RepairDetailProps) {
  const { data, isLoading } = useRepairById(Number(id));
  const repair = data?.data;

  const handleBack = () => {
    window.history.back();
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin tip="加载中…" />
      </div>
    );
  }

  if (!repair) {
    return null;
  }

  const statusInfo = REPAIR_STATUS_MAP[repair.status as RepairStatus] || {
    text: repair.status,
    color: 'gray',
  };

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<IconArrowLeft />} onClick={handleBack}>
            返回
          </Button>
          <h2 style={{ margin: 0 }}>{repair.maintenanceType}</h2>
          <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
        </Space>
      </Card>

      <Card>
        <Tabs defaultActiveTab="info">
          <TabPane key="info" title="基本信息">
            <Descriptions
              column={2}
              title="维修信息"
              data={[
                {
                  label: '维修ID',
                  value: repair.id,
                },
                {
                  label: '状态',
                  value: <Tag color={statusInfo.color}>{statusInfo.text}</Tag>,
                },
                {
                  label: '设备',
                  value: repair.deviceName
                    ? `${repair.deviceName} (${repair.deviceNo || '-'})`
                    : '-',
                },
                {
                  label: '关联故障',
                  value: repair.failureName || '-',
                },
                {
                  label: '维修人员',
                  value: repair.assigneeName || '-',
                },
                {
                  label: '完成时间',
                  value: repair.completeTime || '-',
                },
                {
                  label: '创建时间',
                  value: repair.createTime,
                },
                {
                  label: '更新时间',
                  value: repair.updateTime,
                },
              ]}
            />
          </TabPane>
          <TabPane key="description" title="维修描述">
            <div style={{ padding: '16px 0', whiteSpace: 'pre-wrap' }}>
              {repair.description || '-'}
            </div>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
}

export default RepairDetail;
