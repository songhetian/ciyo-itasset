import React, { useState } from 'react';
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
  Select,
  Modal,
  Form,
} from '@arco-design/web-react';
import {
  IconPlus,
  IconSearch,
  IconDelete,
  IconEdit,
  IconCheck,
  IconClose,
} from '@arco-design/web-react/icon';
import { Link } from 'react-router-dom';
import { useRepairs, useDeleteRepair, useStartRepair, useCompleteRepair } from '../../hooks/useRepairs';
import type { Repair, RepairStatus } from '../../api/repair';
import { useSearchParams } from '../../hooks/useSearchParams';

export const REPAIR_STATUS_MAP: Record<RepairStatus, { text: string; color: string }> = {
  pending: { text: '待处理', color: 'arcoblue' },
  in_progress: { text: '维修中', color: 'orange' },
  completed: { text: '已完成', color: 'green' },
  cancelled: { text: '已取消', color: 'gray' },
};

export const REPAIR_PRIORITY_MAP: Record<RepairPriority, { text: string; color: string }> = {
  low: { text: '低', color: 'gray' },
  medium: { text: '中', color: 'arcoblue' },
  high: { text: '高', color: 'orange' },
  urgent: { text: '紧急', color: 'orange' },
};

const FormItem = Form.Item;

interface RepairListParams {
  keyword: string;
  status: string;
  pageNum: number;
  pageSize: number;
}

export function RepairList() {
  const [params, setParams] = useSearchParams<RepairListParams>({
    keyword: '',
    status: '',
    pageNum: 1,
    pageSize: 20,
  });

  const { data, isLoading } = useRepairs({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
    status: params.status || undefined,
  });

  const deleteRepair = useDeleteRepair();
  const startRepair = useStartRepair();
  const completeRepair = useCompleteRepair();

  const repairs = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '维修描述',
      dataIndex: 'maintenanceType',
      width: 180,
      ellipsis: true,
    },
    {
      title: '设备',
      dataIndex: 'deviceName',
      width: 160,
      render: (name: string, record: Repair) => (
        <div>
          <div>{name || '-'}</div>
          {record.deviceNo && <div style={{ fontSize: 12, color: '#86909c' }}>{record.deviceNo}</div>}
        </div>
      ),
    },
    {
      title: '关联故障',
      dataIndex: 'failureName',
      width: 140,
      ellipsis: true,
      render: (name: string) => name || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: RepairStatus) => {
        const config = REPAIR_STATUS_MAP[status];
        if (!config) return <Tag>{status}</Tag>;
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '维修人员',
      dataIndex: 'assigneeName',
      width: 100,
      render: (name: string) => name || '-',
    },
    {
      title: '操作',
      width: 220,
      fixed: 'right' as const,
      render: (_: unknown, record: Repair) => (
        <Space>
          {record.status === 'pending' && (
            <Button
              type="text"
              status="success"
              icon={<IconCheck />}
              onClick={() => {
                startRepair.mutate(record.id);
              }}
            >
              开始维修
            </Button>
          )}
          {record.status === 'in_progress' && (
            <Button
              type="text"
              status="success"
              icon={<IconCheck />}
              onClick={() => {
                completeRepair.mutate(record.id);
              }}
            >
              完成维修
            </Button>
          )}
          <Link to={`/repairs/edit/${record.id}`} style={{ textDecoration: 'none' }}>
            <Button type="text" icon={<IconEdit />}>
              编辑
            </Button>
          </Link>
          <Popconfirm
            title="确认删除"
            content={`确定要删除维修申请 "${record.title}" 吗？`}
            onOk={() => deleteRepair.mutate(record.id)}
          >
            <Button type="text" status="danger" icon={<IconDelete />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handlePageChange = (page: number, size?: number) => {
    setParams({
      pageNum: page,
      ...(size && size !== params.pageSize ? { pageSize: size } : {}),
    });
  };

  const handleSearch = (value: string) => {
    setParams({ keyword: value, pageNum: 1 });
  };

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>维修管理</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space wrap>
          <Input.Search
            placeholder="搜索维修标题"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: 240 }}
            allowClear
          />
          <Select
            placeholder="状态"
            value={params.status || undefined}
            onChange={(v) => setParams({ status: v || '', pageNum: 1 })}
            style={{ width: 120 }}
            allowClear
          >
            {Object.entries(REPAIR_STATUS_MAP).map(([key, val]) => (
              <Select.Option key={key} value={key}>
                {val.text}
              </Select.Option>
            ))}
          </Select>
          <Link to="/repairs/create" style={{ textDecoration: 'none' }}>
            <Button type="primary" icon={<IconPlus />}>
              新增维修申请
            </Button>
          </Link>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : repairs.length === 0 ? (
        <Empty
          description={params.keyword ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && (
            <Link to="/repairs/create" style={{ textDecoration: 'none' }}>
              <Button type="primary">新增维修申请</Button>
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
            data={repairs}
            rowKey="id"
            pagination={false}
            scroll={{ x: 1200 }}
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

export default RepairList;
