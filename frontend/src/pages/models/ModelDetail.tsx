import React from 'react';
import {
  Card,
  Button,
  Space,
  Descriptions,
  Spin,
  List,
  Tag,
} from '@arco-design/web-react';
import { IconArrowLeft, IconEdit } from '@arco-design/web-react/icon';
import { useModelById } from '../../hooks/useModels';

interface ModelDetailProps {
  id: string;
}

export function ModelDetail({ id }: ModelDetailProps) {
  const { data, isLoading } = useModelById(id ? Number(id) : null);
  const model = data?.data;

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

  if (!model) {
    return null;
  }

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<IconArrowLeft />} onClick={handleBack}>
            返回
          </Button>
          <h2 style={{ margin: 0 }}>{model.name}</h2>
          <Tag color="blue">{model.modelNumber}</Tag>
          <Space style={{ marginLeft: 'auto' }}>
            <Button type="primary" icon={<IconEdit />}>
              编辑
            </Button>
          </Space>
        </Space>
      </Card>

      <Card>
        <Descriptions
          column={2}
          title="基本信息"
          data={[
            {
              label: '型号名称',
              value: model.name,
            },
            {
              label: '型号编号',
              value: model.modelNumber || '-',
            },
            {
              label: '分类ID',
              value: model.categoryId,
            },
            {
              label: '配件数量',
              value: model.accessories?.length || 0,
            },
            {
              label: '创建时间',
              value: model.createTime,
            },
            {
              label: '更新时间',
              value: model.updateTime || '-',
            },
          ]}
        />

        <div style={{ marginTop: 24 }}>
          <h3 style={{ marginBottom: 16 }}>配件组合</h3>
          <List
            dataSource={model.accessories || []}
            render={(item) => (
              <List.Item key={item.accessoryId}>
                <List.Item.Meta
                  title={
                    <Space>
                      <span>{item.accessory.name}</span>
                      {item.quantity > 1 && (
                        <Tag color="blue">×{item.quantity}</Tag>
                      )}
                    </Space>
                  }
                  description={
                    <div>
                      <div>编号: {item.accessory.assetNumber}</div>
                      {item.accessory.specifications && (
                        <div>规格: {item.accessory.specifications}</div>
                      )}
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </div>
      </Card>
    </div>
  );
}

export default ModelDetail;
