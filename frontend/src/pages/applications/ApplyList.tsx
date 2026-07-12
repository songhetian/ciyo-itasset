import React, { useState } from 'react';
import {
  Table,
  Button,
  Select,
  Space,
  Card,
  Pagination,
  Tag,
  Popconfirm,
  Spin,
  Empty,
  Modal,
  Form,
  Input,
  Message,
  InputNumber,
  Descriptions,
} from '@arco-design/web-react';
import {
  IconPlus,
  IconDelete,
  IconEye,
  IconCheck,
  IconClose,
} from '@arco-design/web-react/icon';
import { Link } from 'react-router-dom';
import {
  useApplications,
  useCreateApplication,
  useApproveApplication,
  useRejectApplication,
  useCompleteApplication,
  useDeleteApplication,
} from '../../hooks/useApplications';
import type { Application, ApplyType } from '../../api/apply';
import { useSearchParams } from '../../hooks/useSearchParams';

const FormItem = Form.Item;

const APPLY_TYPE_MAP: Record<ApplyType, string> = {
  device: '设备领用',
  accessory: '配件申领',
  repair: '维修申请',
};

export const APPLY_STATUS_MAP: Record<string, { text: string; color: string }> = {
  pending: { text: '待审批', color: 'arcoblue' },
  approved: { text: '已通过', color: 'green' },
  rejected: { text: '已拒绝', color: 'gray' },
  completed: { text: '已完成', color: 'gray' },
};

interface ApplyListParams {
  applyType: string;
  status: string;
  pageNum: number;
  pageSize: number;
}

export function ApplyList() {
  const [params, setParams] = useSearchParams<ApplyListParams>({
    applyType: '',
    status: '',
    pageNum: 1,
    pageSize: 20,
  });

  const [createVisible, setCreateVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [approveVisible, setApproveVisible] = useState(false);
  const [rejectVisible, setRejectVisible] = useState(false);
  const [currentApply, setCurrentApply] = useState<Application | null>(null);
  const [createForm] = Form.useForm();
  const [approveForm] = Form.useForm();
  const [rejectForm] = Form.useForm();

  const { data, isLoading } = useApplications({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    applyType: params.applyType || undefined,
    status: params.status || undefined,
  });

  const createApplication = useCreateApplication();
  const approveApplication = useApproveApplication();
  const rejectApplication = useRejectApplication();
  const completeApplication = useCompleteApplication();
  const deleteApplication = useDeleteApplication();

  const applications = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '申请单号',
      dataIndex: 'applyNo',
      width: 160,
      render: (applyNo: string, record: Application) => (
        <Link to={`/applications/${record.id}`} style={{ textDecoration: 'none', cursor: 'pointer' }}>
          {applyNo}
        </Link>
      ),
    },
    {
      title: '申请类型',
      dataIndex: 'applyType',
      width: 120,
      render: (type: ApplyType) => APPLY_TYPE_MAP[type] || type,
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      width: 80,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => {
        const statusInfo = APPLY_STATUS_MAP[status];
        return statusInfo ? (
          <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
        ) : (
          status
        );
      },
    },
    {
      title: '申请说明',
      dataIndex: 'description',
      ellipsis: true,
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      width: 180,
    },
    {
      title: '操作',
      width: 200,
      render: (_: unknown, record: Application) => (
        <Space>
          <Button
            type="text"
            icon={<IconEye />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status === 'pending' && (
            <>
              <Button
                type="text"
                status="success"
                icon={<IconCheck />}
                onClick={() => handleApprove(record)}
              >
                通过
              </Button>
              <Button
                type="text"
                status="danger"
                icon={<IconClose />}
                onClick={() => handleReject(record)}
              >
                拒绝
              </Button>
            </>
          )}
          {record.status === 'approved' && (
            <Button
              type="text"
              status="success"
              onClick={() => handleComplete(record)}
            >
              完成
            </Button>
          )}
          <Popconfirm
            title="确认删除"
            content="确定要删除这条申请记录吗？"
            onOk={() => handleDelete(record.id)}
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

  const handleCreate = () => {
    createForm.resetFields();
    setCreateVisible(true);
  };

  const handleViewDetail = (apply: Application) => {
    setCurrentApply(apply);
    setDetailVisible(true);
  };

  const handleApprove = (apply: Application) => {
    setCurrentApply(apply);
    approveForm.resetFields();
    setApproveVisible(true);
  };

  const handleReject = (apply: Application) => {
    setCurrentApply(apply);
    rejectForm.resetFields();
    setRejectVisible(true);
  };

  const handleComplete = async (apply: Application) => {
    await completeApplication.mutateAsync(apply.id);
    Message.success('已标记为完成');
  };

  const handleDelete = async (id: number) => {
    await deleteApplication.mutateAsync(id);
    Message.success('删除成功');
  };

  const handleCreateSubmit = async () => {
    try {
      const values = await createForm.validate();
      await createApplication.mutateAsync(values);
      Message.success('申请提交成功');
      setCreateVisible(false);
    } catch (err) {
      // 验证失败
    }
  };

  const handleApproveSubmit = async () => {
    if (!currentApply) return;
    try {
      const values = await approveForm.validate();
      await approveApplication.mutateAsync({ id: currentApply.id, data: values });
      Message.success('审批通过');
      setApproveVisible(false);
    } catch (err) {
      // 验证失败
    }
  };

  const handleRejectSubmit = async () => {
    if (!currentApply) return;
    try {
      const values = await rejectForm.validate();
      await rejectApplication.mutateAsync({ id: currentApply.id, data: values });
      Message.success('已拒绝申请');
      setRejectVisible(false);
    } catch (err) {
      // 验证失败
    }
  };

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ margin: 0 }}>申请管理</h1>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space>
          <Select
            placeholder="申请类型"
            value={params.applyType || undefined}
            onChange={(v) => setParams({ applyType: v || '', pageNum: 1 })}
            style={{ width: 160 }}
            allowClear
          >
            <Select.Option value="device">设备领用</Select.Option>
            <Select.Option value="accessory">配件申领</Select.Option>
            <Select.Option value="repair">维修申请</Select.Option>
          </Select>
          <Select
            placeholder="状态筛选"
            value={params.status || undefined}
            onChange={(v) => setParams({ status: v || '', pageNum: 1 })}
            style={{ width: 140 }}
            allowClear
          >
            <Select.Option value="pending">待审批</Select.Option>
            <Select.Option value="approved">已通过</Select.Option>
            <Select.Option value="rejected">已拒绝</Select.Option>
            <Select.Option value="completed">已完成</Select.Option>
          </Select>
          <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
            新建申请
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : applications.length === 0 ? (
        <Empty
          description={params.applyType || params.status ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.applyType && !params.status && (
            <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
              新建申请
            </Button>
          )}
          {(params.applyType || params.status) && (
            <Button onClick={() => setParams({ applyType: '', status: '', pageNum: 1 })}>
              重置筛选
            </Button>
          )}
        </Empty>
      ) : (
        <>
          <Table
            columns={columns}
            data={applications}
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

      <Modal
        title="新建申请"
        visible={createVisible}
        onOk={handleCreateSubmit}
        onCancel={() => setCreateVisible(false)}
        confirmLoading={createApplication.isPending}
      >
        <Form form={createForm} layout="vertical">
          <FormItem
            label="申请类型"
            field="applyType"
            rules={[{ required: true, message: '请选择申请类型' }]}
          >
            <Select placeholder="请选择申请类型…" style={{ width: '100%' }}>
              <Select.Option value="device">设备领用</Select.Option>
              <Select.Option value="accessory">配件申领</Select.Option>
              <Select.Option value="repair">维修申请</Select.Option>
            </Select>
          </FormItem>
          <FormItem
            label="资产ID"
            field="assetId"
            rules={[{ required: true, message: '请输入资产ID' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入资产ID…" />
          </FormItem>
          <FormItem
            label="申请数量"
            field="quantity"
            initialValue={1}
            rules={[{ required: true, message: '请输入数量' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入数量…" />
          </FormItem>
          <FormItem
            label="申请说明"
            field="description"
            rules={[
              { required: true, message: '请输入申请说明' },
              { maxLength: 1000, message: '申请说明不能超过 1000 字符' },
            ]}
          >
            <Input.TextArea
              placeholder="请输入申请说明…"
              maxLength={1000}
              style={{ minHeight: 100 }}
              showWordLimit
            />
          </FormItem>
        </Form>
      </Modal>

      <Modal
        title="申请详情"
        visible={detailVisible}
        onOk={() => setDetailVisible(false)}
        onCancel={() => setDetailVisible(false)}
        okText="关闭"
        footer={null}
        style={{ width: 600 }}
      >
        {currentApply && (
          <Descriptions
            column={1}
            data={[
              { label: '申请单号', value: currentApply.applyNo },
              { label: '申请类型', value: APPLY_TYPE_MAP[currentApply.applyType] },
              { label: '资产ID', value: currentApply.assetId || '-' },
              { label: '数量', value: currentApply.quantity },
              {
                label: '状态',
                value: (
                  <Tag color={APPLY_STATUS_MAP[currentApply.status]?.color || 'gray'}>
                    {APPLY_STATUS_MAP[currentApply.status]?.text || currentApply.status}
                  </Tag>
                ),
              },
              { label: '申请说明', value: currentApply.description || '-' },
              { label: '审批意见', value: currentApply.approvalNote || '-' },
              { label: '申请时间', value: currentApply.createdAt },
              { label: '审批时间', value: currentApply.approvalTime || '-' },
            ]}
          />
        )}
      </Modal>

      <Modal
        title="审批通过"
        visible={approveVisible}
        onOk={handleApproveSubmit}
        onCancel={() => setApproveVisible(false)}
        confirmLoading={approveApplication.isPending}
      >
        <Form form={approveForm} layout="vertical">
          <FormItem label="审批意见" field="approvalNote">
            <Input.TextArea
              placeholder="请输入审批意见（可选）…"
              maxLength={255}
              style={{ minHeight: 80 }}
              showWordLimit
              allowClear
            />
          </FormItem>
        </Form>
      </Modal>

      <Modal
        title="拒绝申请"
        visible={rejectVisible}
        onOk={handleRejectSubmit}
        onCancel={() => setRejectVisible(false)}
        confirmLoading={rejectApplication.isPending}
      >
        <Form form={rejectForm} layout="vertical">
          <FormItem label="拒绝原因" field="approvalNote">
            <Input.TextArea
              placeholder="请输入拒绝原因…"
              maxLength={255}
              style={{ minHeight: 80 }}
              showWordLimit
              allowClear
            />
          </FormItem>
        </Form>
      </Modal>
    </Card>
  );
}

export default ApplyList;
