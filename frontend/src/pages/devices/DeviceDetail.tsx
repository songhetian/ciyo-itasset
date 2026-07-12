import React from 'react';
import { Card, Descriptions, Tag, Spin, Button, Space } from '@arco-design/web-react';
import { IconEdit, IconLeft } from '@arco-design/web-react/icon';
import { useParams, Link } from 'react-router-dom';
import { useDeviceById } from '../../hooks/useDevices';
import { statusMap } from './DeviceList';

interface DeviceDetailProps {
  id?: string;
}

export function DeviceDetail({ id }: DeviceDetailProps) {
  const params = useParams<{ id?: string }>();
  const deviceId = id || params.id;
  const { data, isLoading } = useDeviceById(deviceId);

  const device = data?.data;

  if (isLoading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      </Card>
    );
  }

  if (!device) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 40 }}>
          设备不存在
        </div>
      </Card>
    );
  }

  const statusConfig = statusMap[device.status];

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <Link to="/devices" style={{ textDecoration: 'none' }}>
            <Button icon={<IconLeft />}>
              返回
            </Button>
          </Link>
          <h2 style={{ margin: 0 }}>{device.name}</h2>
          <Tag color={statusConfig.color}>{statusConfig.text}</Tag>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Link to={`/devices/edit/${id}`} style={{ textDecoration: 'none' }}>
          <Button type="primary" icon={<IconEdit />}>
            编辑
          </Button>
        </Link>
      </div>

      <Descriptions column={2} bordered>
        <Descriptions.Item label="资产编号">{device.assetNo}</Descriptions.Item>
        <Descriptions.Item label="分类">{device.category}</Descriptions.Item>
        <Descriptions.Item label="品牌">{device.brand}</Descriptions.Item>
        <Descriptions.Item label="型号">{device.model}</Descriptions.Item>
        <Descriptions.Item label="序列号">{device.serialNumber}</Descriptions.Item>
        <Descriptions.Item label="部门">{device.department}</Descriptions.Item>
        <Descriptions.Item label="负责人">{device.owner}</Descriptions.Item>
        <Descriptions.Item label="位置">{device.location}</Descriptions.Item>
        <Descriptions.Item label="购买日期">{device.purchaseDate}</Descriptions.Item>
        <Descriptions.Item label="保修到期">{device.warrantyExpireDate}</Descriptions.Item>
        <Descriptions.Item label="价格">{device.price} 元</Descriptions.Item>
        <Descriptions.Item label="创建时间">{device.createdAt}</Descriptions.Item>
        <Descriptions.Item label="描述" span={2}>
          {device.description || '-'}
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
}

export default DeviceDetail;