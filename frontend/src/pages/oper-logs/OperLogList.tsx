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
  Modal,
  Descriptions,
} from '@arco-design/web-react';
import { IconDelete, IconEye } from '@arco-design/web-react/icon';
import { useOperLogs, useRemoveOperLog, useClearOperLogs, useOperLog } from '../../hooks/useOperLogs';
import type { OperLog } from '../../api/oper-log';
import { useSearchParams } from '../../hooks/useSearchParams';
import { formatDateTime } from '../../utils/formatDate';

const STATUS_OPTIONS: { value: number; label: string; color: string }[] = [
  { value: 0, label: '成功', color: 'green' },
  { value: 1, label: '失败', color: 'red' },
];

const BUSINESS_TYPE_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: '其它' },
  { value: 1, label: '新增' },
  { value: 2, label: '修改' },
  { value: 3, label: '删除' },
  { value: 4, label: '授权' },
  { value: 5, label: '导出' },
  { value: 6, label: '导入' },
  { value: 7, label: '强退' },
  { value: 8, label: '生成代码' },
  { value: 9, label: '清空数据' },
];

interface OperLogListParams {
  operName: string;
  status: string;
  title: string;
  businessType: string;
  pageNum: number;
  pageSize: number;
}

export function OperLogList() {
  const [params, setParams] = useSearchParams<OperLogListParams>({
    operName: '',
    status: '',
    title: '',
    businessType: '',
    pageNum: 1,
    pageSize: 20,
  });
  const [operName, setOperName] = useState<string>(params.operName);
  const [status, setStatus] = useState<number | undefined>(params.status ? Number(params.status) : undefined);
  const [title, setTitle] = useState<string>(params.title);
  const [businessType, setBusinessType] = useState<number | undefined>(params.businessType ? Number(params.businessType) : undefined);
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);

  const { data, isLoading, refetch } = useOperLogs({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    operName: params.operName || undefined,
    status: params.status ? Number(params.status) : undefined,
    title: params.title || undefined,
    businessType: params.businessType ? Number(params.businessType) : undefined,
  });

  const { mutate: removeLog, isLoading: removing } = useRemoveOperLog();
  const { mutate: clearAll, isLoading: clearing } = useClearOperLogs();

  const { data: detailData, isLoading: detailLoading } = useOperLog(detailId || 0);

  const logs = data?.data.list || [];
  const total = data?.data.total || 0;

  const handleSearch = () => {
    setParams({
      operName,
      status: status !== undefined ? String(status) : '',
      title,
      businessType: businessType !== undefined ? String(businessType) : '',
      pageNum: 1,
    });
  };

  const handleReset = () => {
    setOperName('');
    setStatus(undefined);
    setTitle('');
    setBusinessType(undefined);
    setParams({
      operName: '',
      status: '',
      title: '',
      businessType: '',
      pageNum: 1,
    });
  };

  const handleDetail = (id: number) => {
    setDetailId(id);
    setDetailVisible(true);
  };

  const handleDelete = (id: number) => {
    removeLog(id, {
      onSuccess: () => {
        Message.success('删除成功');
        refetch();
      },
      onError: (err: any) => {
        const msg = err?.response?.data?.msg || err?.message || '服务器异常，请稍后重试';
        Message.error(`删除失败：${msg}`);
      },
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

  const renderBusinessType = (type: number) => {
    const opt = BUSINESS_TYPE_OPTIONS.find((o) => o.value === type);
    return opt ? opt.label : type;
  };

  const renderStatus = (s: number) => {
    const config = STATUS_OPTIONS.find((opt) => opt.value === s) || {
      label: String(s),
      color: 'gray',
    };
    return <Tag color={config.color}>{config.label}</Tag>;
  };

  const columns = [
    {
      title: '模块名称',
      dataIndex: 'title',
      width: 150,
      ellipsis: true,
    },
    {
      title: '业务类型',
      dataIndex: 'businessType',
      width: 100,
      render: renderBusinessType,
    },
    {
      title: '方法',
      dataIndex: 'method',
      width: 200,
      ellipsis: true,
    },
    {
      title: '请求方式',
      dataIndex: 'requestMethod',
      width: 100,
    },
    {
      title: '操作人',
      dataIndex: 'operName',
      width: 120,
    },
    {
      title: 'IP地址',
      dataIndex: 'operIp',
      width: 140,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: renderStatus,
    },
    {
      title: '操作时间',
      dataIndex: 'operTime',
      width: 180,
      render: (time: string) => formatDateTime(time),
    },
    {
      title: '操作',
      dataIndex: 'actions',
      width: 140,
      render: (_: unknown, record: OperLog) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<IconEye />}
            onClick={() => handleDetail(record.id)}
          >
            详情
          </Button>
          <Popconfirm
            title="确定要删除这条日志吗？"
            okText="确定"
            cancelText="取消"
            onOk={() => handleDelete(record.id)}
          >
            <Button type="text" size="small" status="danger" icon={<IconDelete />} loading={removing}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const detail = detailData?.data;

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>系统操作日志</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space wrap>
          <Input
            placeholder="模块名称"
            value={title}
            onChange={setTitle}
            style={{ width: 180 }}
            allowClear
          />
          <Input
            placeholder="操作人"
            value={operName}
            onChange={setOperName}
            style={{ width: 150 }}
            allowClear
          />
          <Select
            placeholder="业务类型"
            value={businessType}
            onChange={setBusinessType}
            style={{ width: 130 }}
            allowClear
          >
            {BUSINESS_TYPE_OPTIONS.map((opt) => (
              <Select.Option key={opt.value} value={opt.value}>
                {opt.label}
              </Select.Option>
            ))}
          </Select>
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
          <Button onClick={handleReset}>
            重置
          </Button>
          <Popconfirm
            title="确定要清空所有操作日志吗？"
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
        <Empty description="暂无数据" />
      ) : (
        <>
          <Table
            columns={columns}
            data={logs}
            rowKey="id"
            pagination={false}
            scroll={{ x: 1300 }}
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

      <Modal
        title="日志详情"
        visible={detailVisible}
        onOk={() => setDetailVisible(false)}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={800}
      >
        {detailLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin tip="加载中…" />
          </div>
        ) : detail ? (
          <Descriptions column={2} border size="small">
            <Descriptions.Item label="模块名称">{detail.title}</Descriptions.Item>
            <Descriptions.Item label="业务类型">{renderBusinessType(detail.businessType)}</Descriptions.Item>
            <Descriptions.Item label="操作人">{detail.operName}</Descriptions.Item>
            <Descriptions.Item label="所属部门">{detail.deptName}</Descriptions.Item>
            <Descriptions.Item label="请求方式">{detail.requestMethod}</Descriptions.Item>
            <Descriptions.Item label="操作状态">{renderStatus(detail.status)}</Descriptions.Item>
            <Descriptions.Item label="IP地址">{detail.operIp}</Descriptions.Item>
            <Descriptions.Item label="操作地点">{detail.operLocation}</Descriptions.Item>
            <Descriptions.Item label="操作时间">
              {formatDateTime(detail.operTime)}
            </Descriptions.Item>
            <Descriptions.Item label="操作方法">{detail.method}</Descriptions.Item>
            <Descriptions.Item label="请求URL" span={2}>{detail.operUrl}</Descriptions.Item>
            <Descriptions.Item label="请求参数" span={2}>
              <div style={{ maxHeight: 150, overflow: 'auto', fontFamily: 'monospace', fontSize: 12 }}>
                {detail.operParam || '-'}
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="返回结果" span={2}>
              <div style={{ maxHeight: 150, overflow: 'auto', fontFamily: 'monospace', fontSize: 12 }}>
                {detail.jsonResult || '-'}
              </div>
            </Descriptions.Item>
            {detail.status === 1 && (
              <Descriptions.Item label="错误消息" span={2}>
                <div style={{ maxHeight: 100, overflow: 'auto', color: 'var(--color-red-6)', fontFamily: 'monospace', fontSize: 12 }}>
                  {detail.errorMsg || '-'}
                </div>
              </Descriptions.Item>
            )}
          </Descriptions>
        ) : null}
      </Modal>
    </Card>
  );
}

export default OperLogList;
