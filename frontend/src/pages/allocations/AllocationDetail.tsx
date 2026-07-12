import React from 'react';
import {
  Card,
  Button,
  Space,
  Tag,
  Descriptions,
  Spin,
} from '@arco-design/web-react';
import { IconArrowLeft, IconRefresh } from '@arco-design/web-react/icon';
import { useAllocationById, useReturnAllocation } from '../../hooks/useAllocations';
import type { AllocationStatus, AssetType, OwnerType } from '../../api/allocation';
import { ALLOCATION_STATUS_MAP } from './AllocationList';

const ASSET_TYPE_MAP: Record<string, string> = {
  device: '设备',
  accessory: '配件',
};

const OWNER_TYPE_MAP: Record<string, string> = {
  user: '用户',
  location: '位置',
  asset: '资产',
};

interface AllocationDetailProps {
  id: string;
}

export function AllocationDetail({ id }: AllocationDetailProps) {
  const { data, isLoading } = useAllocationById(id ? Number(id) : null);
  const returnAllocation = useReturnAllocation();
  const allocation = data?.data;

  const handleBack = () => {
    window.history.back();
  };

  const handleReturn = async () => {
    if (allocation) {
      await returnAllocation.mutateAsync(allocation.id);
    }
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin tip="加载中…" />
      </div>
    );
  }

  if (!allocation) {
    return null;
  }

  const statusInfo = ALLOCATION_STATUS_MAP[allocation.status] || {
    text: allocation.status,
    color: 'gray',
  };

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<IconArrowLeft />} onClick={handleBack}>
            返回
          </Button>
          <h2 style={{ margin: 0 }}>分配详情</h2>
          <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
          <Space style={{ marginLeft: 'auto' }}>
            {allocation.status === 'active' && (
              <Button
                type="primary"
                icon={<IconRefresh />}
                onClick={handleReturn}
                loading={returnAllocation.isPending}
              >
                归还
              </Button>
            )}
          </Space>
        </Space>
      </Card>

      <Card>
        <Descriptions
          column={2}
          title="分配信息"
          data={[
            {
              label: 'ID',
              value: allocation.id,
            },
            {
              label: '状态',
              value: <Tag color={statusInfo.color}>{statusInfo.text}</Tag>,
            },
            {
              label: '资产ID',
              value: allocation.assetId,
            },
            {
              label: '资产类型',
              value: ASSET_TYPE_MAP[allocation.assetType] || allocation.assetType,
            },
            {
              label: '使用者ID',
              value: allocation.ownerId || '-',
            },
            {
              label: '使用者类型',
              value: OWNER_TYPE_MAP[allocation.ownerType] || allocation.ownerType,
            },
            {
              label: '数量',
              value: allocation.quantity,
            },
            {
              label: '分配日期',
              value: allocation.allocationDate,
            },
            {
              label: '预计归还日期',
              value: allocation.expectedReturnDate || '-',
            },
            {
              label: '实际归还日期',
              value: allocation.returnDate || '-',
            },
            {
              label: '备注',
              value: allocation.note || '-',
              span: 2,
            },
            {
              label: '创建时间',
              value: allocation.createdAt,
            },
            {
              label: '更新时间',
              value: allocation.updatedAt || '-',
            },
          ]}
        />
      </Card>
    </div>
  );
}

export default AllocationDetail;
