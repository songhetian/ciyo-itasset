import React from 'react';
import { Card, Descriptions, Tag, Spin, Button, Space } from '@arco-design/web-react';
import { IconEdit, IconLeft } from '@arco-design/web-react/icon';
import { useParams, Link } from 'react-router-dom';
import { useAccessoryById } from '../../hooks/useAccessories';
import type { AccessoryCategory } from '../../api/accessory';

const categoryMap: Record<AccessoryCategory, string> = {
  mouse: '鼠标',
  keyboard: '键盘',
  charger: '充电器',
  cable: '数据线',
  bag: '电脑包',
  stand: '支架',
  headphone: '耳机',
  other: '其他',
};

interface AccessoryDetailProps {
  id?: string;
}

export function AccessoryDetail({ id }: AccessoryDetailProps) {
  const params = useParams<{ id?: string }>();
  const accessoryId = id || params.id;
  const { data, isLoading } = useAccessoryById(accessoryId);

  const accessory = data?.data;

  if (isLoading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      </Card>
    );
  }

  if (!accessory) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 40 }}>
          配件不存在
        </div>
      </Card>
    );
  }

  const isLowStock = accessory.stock < accessory.warningThreshold;

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <Link to="/accessories" style={{ textDecoration: 'none' }}>
            <Button icon={<IconLeft />}>
              返回
            </Button>
          </Link>
          <h2 style={{ margin: 0 }}>{accessory.name}</h2>
          {isLowStock && (
            <Tag color="red">库存预警</Tag>
          )}
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Link to={`/accessories/edit/${id}`} style={{ textDecoration: 'none' }}>
          <Button type="primary" icon={<IconEdit />}>
            编辑
          </Button>
        </Link>
      </div>

      <Descriptions column={2} bordered>
        <Descriptions.Item label="配件名称">{accessory.name}</Descriptions.Item>
        <Descriptions.Item label="分类">{categoryMap[accessory.category] || accessory.category}</Descriptions.Item>
        <Descriptions.Item label="品牌">{accessory.brand}</Descriptions.Item>
        <Descriptions.Item label="型号">{accessory.model}</Descriptions.Item>
        <Descriptions.Item label="规格">{accessory.spec || '-'}</Descriptions.Item>
        <Descriptions.Item label="单位">{accessory.unit}</Descriptions.Item>
        <Descriptions.Item label="库存数量">
          {accessory.stock} {accessory.unit}
          {isLowStock && (
            <Tag color="red" style={{ marginLeft: 8 }}>
              库存预警
            </Tag>
          )}
        </Descriptions.Item>
        <Descriptions.Item label="预警阈值">{accessory.warningThreshold} {accessory.unit}</Descriptions.Item>
        <Descriptions.Item label="单价">{accessory.price.toFixed(2)} 元</Descriptions.Item>
        <Descriptions.Item label="创建时间">{accessory.createdAt}</Descriptions.Item>
        <Descriptions.Item label="更新时间">{accessory.updatedAt}</Descriptions.Item>
        <Descriptions.Item label="描述" span={2}>
          {accessory.description || '-'}
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
}

export default AccessoryDetail;
