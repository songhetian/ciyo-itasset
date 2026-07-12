import React from 'react';
import {
  Card,
  Button,
  Space,
  Tag,
  Descriptions,
  Spin,
} from '@arco-design/web-react';
import { IconArrowLeft } from '@arco-design/web-react/icon';
import { useDeviceUpgradeById } from '../../hooks/useDeviceUpgrades';
import type { OperationType } from '../../api/device-upgrade';

const OPERATION_TYPE_MAP: Record<string, { text: string; color: string }> = {
  ADD: { text: '添加', color: 'green' },
  REPLACE: { text: '替换', color: 'blue' },
  REMOVE: { text: '移除', color: 'red' },
};

interface DeviceUpgradeDetailProps {
  id: string;
}

export function DeviceUpgradeDetail({ id }: DeviceUpgradeDetailProps) {
  const { data, isLoading } = useDeviceUpgradeById(id ? Number(id) : null);
  const upgrade = data?.data;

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

  if (!upgrade) {
    return null;
  }

  const opType = OPERATION_TYPE_MAP[upgrade.operationType] || {
    text: upgrade.operationType,
    color: 'gray',
  };

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<IconArrowLeft />} onClick={handleBack}>
            返回
          </Button>
          <h2 style={{ margin: 0 }}>设备升级详情</h2>
          <Tag color={opType.color}>{opType.text}</Tag>
        </Space>
      </Card>

      <Card>
        <Descriptions
          column={2}
          title="升级信息"
          data={[
            {
              label: 'ID',
              value: upgrade.id,
            },
            {
              label: '操作类型',
              value: <Tag color={opType.color}>{opType.text}</Tag>,
            },
            {
              label: '设备ID',
              value: upgrade.deviceId,
            },
            {
              label: '配件ID',
              value: upgrade.accessoryId,
            },
            {
              label: '原配件ID',
              value: upgrade.originalAccessoryId || '-',
            },
            {
              label: '数量',
              value: upgrade.quantity,
            },
            {
              label: '备注',
              value: upgrade.note || '-',
              span: 2,
            },
            {
              label: '创建时间',
              value: upgrade.createdAt,
            },
            {
              label: '更新时间',
              value: upgrade.updatedAt || '-',
            },
          ]}
        />
      </Card>
    </div>
  );
}

export default DeviceUpgradeDetail;
