import React, { useState } from 'react';
import {
  Table,
  Button,
  Space,
  Card,
  Pagination,
  Tag,
  Spin,
  Empty,
  Select,
  Input,
  Popconfirm,
  Message,
} from '@arco-design/web-react';
import { IconDelete } from '@arco-design/web-react/icon';
import { useLoginLogs, useClearLoginLogs } from '../../hooks/useLoginLogs';
import type { LoginLogStatus } from '../../api/login-log';
import { useSearchParams } from '../../hooks/useSearchParams';
import { formatDateTime } from '../../utils/formatDate';

const STATUS_OPTIONS: { value: LoginLogStatus; label: string; color: string }[] = [
  { value: '0', label: '成功', color: 'green' },
  { value: '1', label: '失败', color: 'red' },
];

interface LoginLogListParams {
  userName: string;
  status: string;
  pageNum: number;
  pageSize: number;
}

export function LoginLogList() {
  const [params, setParams] = useSearchParams<LoginLogListParams>({
    userName: '',
    status: '',
    pageNum: 1,
    pageSize: 20,
  });
  const [userName, setUserName] = useState<string>(params.userName);
  const [status, setStatus] = useState<string>(params.status);

  const { data, isLoading, refetch } = useLoginLogs({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    userName: params.userName || undefined,
    status: (params.status as LoginLogStatus) || undefined,
  });

  const { mutate: clearAll, isLoading: clearing } = useClearLoginLogs();

  const logs = data?.data.list || [];
  const total = data?.data.total || 0;

  const handleSearch = () => {
    setParams({
      userName,
      status,
      pageNum: 1,
    });
  };

  const handleClear = () => {
    clearAll(undefined, {
      onSuccess: () => {
        Message.success('清空成功');
        refetch();
      },
      onError: (err: any) => {
        const msg = err?.response?.data?.msg || err?.message || '服务器异常，请稍后重试';
        Message.error(`清空失败：${msg}`);
      },
    });
  };

  const columns = [
    {
      title: '用户名',
      dataIndex: 'userName',
      width: 150,
    },
    {
      title: 'IP地址',
      dataIndex: 'ipaddr',
      width: 140,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => {
        const config = STATUS_OPTIONS.find((opt) => opt.value === status) || {
          label: status,
          color: 'gray',
        };
        return <Tag color={config.color}>{config.label}</Tag>;
      },
    },
    {
      title: '登录时间',
      dataIndex: 'loginTime',
      width: 180,
      render: (time: string) => formatDateTime(time),
    },
    {
      title: '消息',
      dataIndex: 'msg',
      ellipsis: true,
    },
  ];

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>登录日志</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space wrap>
          <Input
            placeholder="用户名"
            value={userName}
            onChange={setUserName}
            style={{ width: 200 }}
            allowClear
          />
          <Select
            placeholder="状态"
            value={status}
            onChange={setStatus}
            style={{ width: 120 }}
            allowClear
          >
            {STATUS_OPTIONS.map((opt) => (
              <Select.Option key={opt.value} value={opt.value}>
                {opt.label}
              </Select.Option>
            ))}
          </Select>
          <Button type="primary" onClick={handleSearch}>
            搜索
          </Button>
          <Popconfirm
            title="确定要清空所有登录日志吗？"
            content="此操作不可恢复，请谨慎操作"
            okText="确定"
            cancelText="取消"
            onOk={handleClear}
          >
            <Button type="outline" status="danger" icon={<IconDelete />} loading={clearing}>
              清空
            </Button>
          </Popconfirm>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : logs.length === 0 ? (
        <Empty
          description={params.keyword ? '没有找到匹配的结果' : '暂无数据'}
        >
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
            data={logs}
            rowKey="id"
            pagination={false}
            scroll={{ x: 700 }}
          />
          <div style={{ marginTop: 20, textAlign: 'right' }}>
            <Pagination
              total={total}
              current={params.pageNum}
              pageSize={params.pageSize}
              onChange={(page, size) => {
                setParams({
                  pageNum: page,
                  ...(size && size !== params.pageSize ? { pageSize: size } : {}),
                });
              }}
              showTotal
              showJumper
              sizeCanChange
            />
          </div>
        </>
      )}
    </Card>
  );
}

export default LoginLogList;
