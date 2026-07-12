import React from 'react';
import {
  Table,
  Button,
  Input,
  Space,
  Card,
  Pagination,
  Tag,
  Popconfirm,
  Spin,
  Empty,
  Checkbox,
} from '@arco-design/web-react';
import { IconPlus, IconSearch, IconDelete, IconEdit } from '@arco-design/web-react/icon';
import { Link } from 'react-router-dom';
import { useAccessories, useDeleteAccessory } from '../../hooks/useAccessories';
import type { Accessory, AccessoryCategory } from '../../api/accessory';
import { useSearchParams } from '../../hooks/useSearchParams';

interface AccessoryListParams {
  keyword: string;
  lowStock: boolean;
  pageNum: number;
  pageSize: number;
}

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

export function AccessoryList() {
  const [params, setParams] = useSearchParams<AccessoryListParams>({
    keyword: '',
    lowStock: false,
    pageNum: 1,
    pageSize: 20,
  });

  const { data, isLoading } = useAccessories({
    page: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
    lowStock: params.lowStock || undefined,
  });

  const deleteAccessory = useDeleteAccessory();

  const accessories = data?.data.list || [];
  const total = data?.data.total || 0;

  const isLowStock = (item: Accessory) => item.stock < item.warningThreshold;

  const columns = [
    {
      title: '配件名称',
      dataIndex: 'name',
      ellipsis: true,
      render: (name: string, record: Accessory) => (
        <Link to={`/accessories/${record.id}`} style={{ textDecoration: 'none', cursor: 'pointer' }}>
          {name}
        </Link>
      ),
    },
    {
      title: '分类',
      dataIndex: 'category',
      width: 100,
      render: (category: AccessoryCategory) => categoryMap[category] || category,
    },
    {
      title: '品牌',
      dataIndex: 'brand',
      width: 120,
    },
    {
      title: '型号',
      dataIndex: 'model',
      width: 140,
    },
    {
      title: '规格',
      dataIndex: 'spec',
      width: 120,
    },
    {
      title: '库存',
      dataIndex: 'stock',
      width: 100,
      render: (stock: number, record: Accessory) => (
        <span>
          {stock} {record.unit}
          {isLowStock(record) && (
            <Tag color="orange" style={{ marginLeft: 8 }}>
              库存预警
            </Tag>
          )}
        </span>
      ),
    },
    {
      title: '预警阈值',
      dataIndex: 'warningThreshold',
      width: 100,
      render: (threshold: number, record: Accessory) => `${threshold} ${record.unit}`,
    },
    {
      title: '单价（元）',
      dataIndex: 'price',
      width: 100,
      render: (price: number) => price.toFixed(2),
    },
    {
      title: '操作',
      width: 160,
      render: (_: unknown, record: Accessory) => (
        <Space>
          <Link to={`/accessories/edit/${record.id}`} style={{ textDecoration: 'none' }}>
            <Button type="text" icon={<IconEdit />}>
              编辑
            </Button>
          </Link>
          <Popconfirm
            title="确认删除"
            content={`确定要删除配件 "${record.name}" 吗？`}
            onOk={() => deleteAccessory.mutate(record.id)}
          >
            <Button type="text" status="danger" icon={<IconDelete />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSearch = (value: string) => {
    setParams({ keyword: value, pageNum: 1 });
  };

  const handlePageChange = (page: number, size?: number) => {
    setParams({
      pageNum: page,
      ...(size && size !== params.pageSize ? { pageSize: size } : {}),
    });
  };

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>配件管理</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space>
          <Input.Search
            placeholder="搜索配件名称/型号"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: 300 }}
            allowClear
          />
          <Checkbox checked={params.lowStock} onChange={(v) => setParams({ lowStock: v })}>
            仅显示库存预警
          </Checkbox>
          <Link to="/accessories/create" style={{ textDecoration: 'none' }}>
            <Button type="primary" icon={<IconPlus />}>
              新增配件
            </Button>
          </Link>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : accessories.length === 0 ? (
        <Empty
          description={params.keyword ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && (
            <Link to="/accessories/create" style={{ textDecoration: 'none' }}>
              <Button type="primary">新增配件</Button>
            </Link>
          )}
          {params.keyword && (
            <Button onClick={() => setParams({ keyword: '', pageNum: 1 })}>
              重置筛选
            </Button>
          )}
        </Empty>
      ) : (
        <>
          <Table
            columns={columns}
            data={accessories}
            rowKey="id"
            pagination={false}
            scroll={{ x: true }}
          />
          <div style={{ marginTop: 20, textAlign: 'right' }}>
            <Pagination
              total={total}
              current={params.pageNum}
              pageSize={params.pageSize}
              onChange={handlePageChange}
              showTotal
              showJumper
              sizeCanChange
              pageSizeChangeResetCurrent={false}
            />
          </div>
        </>
      )}
    </Card>
  );
}

export default AccessoryList;