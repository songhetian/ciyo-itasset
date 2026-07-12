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
  IconCheckCircle,
} from '@arco-design/web-react/icon';
import { Link } from 'react-router-dom';
import { useFaults, useDeleteFault, useHandleFault } from '../../hooks/useFaults';
import type { Fault, FaultSeverity, FaultStatus } from '../../api/fault';
import { useSearchParams } from '../../hooks/useSearchParams';
import { formatDateTime } from '../../utils/formatDate';

export const FAULT_SEVERITY_MAP: Record<FaultSeverity, { text: string; color: string }> = {
  low: { text: '低', color: 'gray' },
  medium: { text: '中', color: 'arcoblue' },
  high: { text: '高', color: 'orange' },
  critical: { text: '紧急', color: 'orange' },
};

export const FAULT_STATUS_MAP: Record<FaultStatus, { text: string; color: string }> = {
  reported: { text: '已上报', color: 'orange' },
  processing: { text: '处理中', color: 'arcoblue' },
  resolved: { text: '已解决', color: 'gray' },
  closed: { text: '已关闭', color: 'gray' },
  cancelled: { text: '已取消', color: 'gray' },
};

const FormItem = Form.Item;

interface FaultListParams {
  keyword: string;
  status: string;
  severity: string;
  pageNum: number;
  pageSize: number;
}

export function FaultList() {
  const [params, setParams] = useSearchParams<FaultListParams>({
    keyword: '',
    status: '',
    severity: '',
    pageNum: 1,
    pageSize: 20,
  });
  const [handleModalVisible, setHandleModalVisible] = useState(false);
  const [currentFault, setCurrentFault] = useState<Fault | null>(null);
  const [handleForm] = Form.useForm();

  const { data, isLoading } = useFaults({
    page: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
    status: (params.status as FaultStatus) || undefined,
    severity: (params.severity as FaultSeverity) || undefined,
  });

  const deleteFault = useDeleteFault();
  const handleFault = useHandleFault();

  const faults = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '故障标题',
      dataIndex: 'title',
      width: 200,
      ellipsis: true,
    },
    {
      title: '设备',
      dataIndex: 'deviceName',
      width: 160,
      render: (name: string, record: Fault) => (
        <div>
          <div>{name}</div>
          <div style={{ fontSize: 12, color: '#86909c' }}>{record.deviceAssetNo}</div>
        </div>
      ),
    },
    {
      title: '严重程度',
      dataIndex: 'severity',
      width: 100,
      render: (severity: FaultSeverity) => {
        const config = FAULT_SEVERITY_MAP[severity];
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: FaultStatus) => {
        const config = FAULT_STATUS_MAP[status];
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '上报人',
      dataIndex: 'reporter',
      width: 100,
    },
    {
      title: '处理人',
      dataIndex: 'handler',
      width: 100,
      render: (handler: string) => handler || '-',
    },
    {
      title: '上报时间',
      dataIndex: 'reportedAt',
      width: 160,
      render: (time: string) => formatDateTime(time),
    },
    {
      title: '操作',
      width: 200,
      fixed: 'right' as const,
      render: (_: unknown, record: Fault) => (
        <Space>
          {record.status === 'reported' && (
            <Button
              type="text"
              icon={<IconCheckCircle />}
              onClick={() => openHandleModal(record)}
            >
              处理
            </Button>
          )}
          <Link to={`/faults/edit/${record.id}`} style={{ textDecoration: 'none' }}>
            <Button type="text" icon={<IconEdit />}>
              编辑
            </Button>
          </Link>
          <Popconfirm
            title="确认删除"
            content={`确定要删除故障 "${record.title}" 吗？`}
            onOk={() => deleteFault.mutate(record.id)}
          >
            <Button type="text" status="danger" icon={<IconDelete />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const openHandleModal = (fault: Fault) => {
    setCurrentFault(fault);
    handleForm.resetFields();
    handleForm.setFieldsValue({
      handler: '',
      status: 'processing',
      resolution: '',
    });
    setHandleModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await handleForm.validate();
      if (currentFault) {
        handleFault.mutate({
          id: currentFault.id,
          data: {
            handler: values.handler,
            handlerId: 'current-user',
            status: values.status,
            resolution: values.resolution,
          },
        });
        setHandleModalVisible(false);
      }
    } catch (error) {
      // validation failed
    }
  };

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
          <h1 style={{ margin: 0 }}>故障管理</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space wrap>
          <Input.Search
            placeholder="搜索故障标题"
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
            {Object.entries(FAULT_STATUS_MAP).map(([key, val]) => (
              <Select.Option key={key} value={key}>
                {val.text}
              </Select.Option>
            ))}
          </Select>
          <Select
            placeholder="严重程度"
            value={params.severity || undefined}
            onChange={(v) => setParams({ severity: v || '', pageNum: 1 })}
            style={{ width: 120 }}
            allowClear
          >
            {Object.entries(FAULT_SEVERITY_MAP).map(([key, val]) => (
              <Select.Option key={key} value={key}>
                {val.text}
              </Select.Option>
            ))}
          </Select>
          <Link to="/faults/create" style={{ textDecoration: 'none' }}>
            <Button type="primary" icon={<IconPlus />}>
              上报故障
            </Button>
          </Link>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : faults.length === 0 ? (
        <Empty
          description={params.keyword ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && (
            <Link to="/faults/create" style={{ textDecoration: 'none' }}>
              <Button type="primary">上报故障</Button>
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
            data={faults}
            rowKey="id"
            pagination={false}
            scroll={{ x: 1100 }}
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

      <Modal
        title="处理故障"
        visible={handleModalVisible}
        onOk={handleSubmit}
        onCancel={() => setHandleModalVisible(false)}
        okText="确认"
        cancelText="取消"
      >
        <Form form={handleForm} layout="vertical">
          <FormItem
            label="处理人"
            field="handler"
            rules={[{ required: true, message: '请输入处理人姓名' }]}
          >
            <Input placeholder="请输入处理人姓名…" />
          </FormItem>
          <FormItem
            label="处理状态"
            field="status"
            rules={[{ required: true, message: '请选择处理状态' }]}
          >
            <Select>
              <Select.Option value="processing">处理中</Select.Option>
              <Select.Option value="resolved">已解决</Select.Option>
              <Select.Option value="closed">已关闭</Select.Option>
              <Select.Option value="cancelled">已取消</Select.Option>
            </Select>
          </FormItem>
          <FormItem
            label="处理说明"
            field="resolution"
            rules={[{ required: true, message: '请输入处理说明' }]}
          >
            <Input.TextArea rows={4} placeholder="请描述处理方案或结果…" />
          </FormItem>
        </Form>
      </Modal>
    </Card>
  );
}

export default FaultList;