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
} from '@arco-design/web-react';
import { IconPlus, IconSearch, IconDelete, IconEdit, IconStop } from '@arco-design/web-react/icon';
import { Link } from 'react-router-dom';
import { useDevices, useDeleteDevice, useScrapDevice } from '../../hooks/useDevices';
import type { Device, DeviceStatus } from '../../api/device';
import { useSearchParams } from '../../hooks/useSearchParams';

interface DeviceListParams {
  keyword: string;
  pageNum: number;
  pageSize: number;
}

export const statusMap: Record<DeviceStatus, { text: string; color: string }> = {
  in_stock: { text: '在库', color: 'arcoblue' },
  using: { text: '使用中', color: 'green' },
  scrapped: { text: '已报废', color: 'gray' },
  repairing: { text: '维修中', color: 'orange' },
};

export function DeviceList() {
  const [params, setParams] = useSearchParams<DeviceListParams>({
    keyword: '',
    pageNum: 1,
    pageSize: 20,
  });

  const { data, isLoading } = useDevices({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
  });

  const deleteDevice = useDeleteDevice();
  const scrapDevice = useScrapDevice();

  const devices = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '设备名称',
      dataIndex: 'name',
      ellipsis: true,
    },
    {
      title: '资产编号',
      dataIndex: 'deviceNo',
      width: 140,
    },
    {
      title: '分类',
      dataIndex: 'categoryName',
      width: 120,
    },
    {
      title: '品牌',
      dataIndex: 'brandName',
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'assetStatus',
      width: 100,
      render: (status: DeviceStatus) => {
        const config = statusMap[status];
        if (!config) return <Tag>{status}</Tag>;
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '部门',
      dataIndex: 'deptName',
      width: 120,
    },
    {
      title: '负责人',
      dataIndex: 'assignedToName',
      width: 100,
      render: (name: string) => name || '-',
    },
    {
      title: '位置',
      dataIndex: 'location',
      width: 120,
    },
    {
      title: '操作',
      width: 220,
      render: (_: unknown, record: Device) => (
        <Space>
          <Link to={`/devices/edit/${record.id}`} style={{ textDecoration: 'none' }}>
            <Button type="text" icon={<IconEdit />}>
              编辑
            </Button>
          </Link>
          {record.assetStatus !== 'scrapped' && (
            <Popconfirm
              title="确认报废"
              content={`确定要报废设备 "${record.name}" 吗？报废后设备将不可恢复。`}
              onOk={() => scrapDevice.mutate({ id: Number(record.id) })}
            >
              <Button type="text" status="warning" icon={<IconStop />}>
                报废
              </Button>
            </Popconfirm>
          )}
          <Popconfirm
            title="确认删除"
            content={`确定要删除设备 "${record.name}" 吗？`}
            onOk={() => deleteDevice.mutate(record.id)}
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
          <h1 style={{ margin: 0 }}>设备管理</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space>
          <Input.Search
            placeholder="搜索设备名称/资产编号"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: 300 }}
            allowClear
          />
          <Link to="/devices/create" style={{ textDecoration: 'none' }}>
            <Button type="primary" icon={<IconPlus />}>
              新增设备
            </Button>
          </Link>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : devices.length === 0 ? (
        <Empty
          description={params.keyword ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && (
            <Link to="/devices/create" style={{ textDecoration: 'none' }}>
              <Button type="primary">新增设备</Button>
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
            data={devices}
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

export default DeviceList;
