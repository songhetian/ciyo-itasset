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
  Message,
  InputNumber,
  DatePicker,
  Input,
} from '@arco-design/web-react';
import {
  IconPlus,
  IconDelete,
  IconRefresh,
} from '@arco-design/web-react/icon';
import {
  useAllocations,
  useCreateAllocation,
  useReturnAllocation,
  useDeleteAllocation,
} from '../../hooks/useAllocations';
import type { Allocation, AssetType, OwnerType, AllocationStatus } from '../../api/allocation';
import { useSearchParams } from '../../hooks/useSearchParams';

const FormItem = Form.Item;

const ASSET_TYPE_MAP: Record<AssetType, string> = {
  device: '设备',
  accessory: '配件',
};

const OWNER_TYPE_MAP: Record<OwnerType, string> = {
  user: '用户',
  location: '位置',
  asset: '资产',
};

export const ALLOCATION_STATUS_MAP: Record<string, { text: string; color: string }> = {
  reserved: { text: '预留', color: 'orange' },
  active: { text: '使用中', color: 'green' },
  returned: { text: '已归还', color: 'gray' },
};

interface AllocationListParams {
  assetType: string;
  status: string;
  pageNum: number;
  pageSize: number;
}

export function AllocationList() {
  const [params, setParams] = useSearchParams<AllocationListParams>({
    assetType: '',
    status: '',
    pageNum: 1,
    pageSize: 20,
  });

  const [createVisible, setCreateVisible] = useState(false);
  const [createForm] = Form.useForm();

  const { data, isLoading } = useAllocations({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    assetType: params.assetType || undefined,
    status: params.status || undefined,
  });

  const createAllocation = useCreateAllocation();
  const returnAllocation = useReturnAllocation();
  const deleteAllocation = useDeleteAllocation();

  const allocations = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80,
    },
    {
      title: '资产类型',
      dataIndex: 'assetType',
      width: 100,
      render: (type: AssetType) => ASSET_TYPE_MAP[type] || type,
    },
    {
      title: '资产ID',
      dataIndex: 'assetId',
      width: 100,
    },
    {
      title: '持有方类型',
      dataIndex: 'ownerType',
      width: 120,
      render: (type: OwnerType) => OWNER_TYPE_MAP[type] || type,
    },
    {
      title: '持有方ID',
      dataIndex: 'ownerId',
      width: 100,
      render: (id: number | null) => id || '-',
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
      render: (status: AllocationStatus) => {
        const statusInfo = ALLOCATION_STATUS_MAP[status];
        return statusInfo ? (
          <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
        ) : (
          status
        );
      },
    },
    {
      title: '分配日期',
      dataIndex: 'allocationDate',
      width: 140,
    },
    {
      title: '预计归还',
      dataIndex: 'expectedReturnDate',
      width: 140,
      render: (date: string | null) => date || '-',
    },
    {
      title: '备注',
      dataIndex: 'note',
      ellipsis: true,
    },
    {
      title: '操作',
      width: 160,
      render: (_: unknown, record: Allocation) => (
        <Space>
          {(record.status === 'active' || record.status === 'reserved') && (
            <Popconfirm
              title="确认归还"
              content="确定要归还这个资产吗？"
              onOk={() => handleReturn(record.id)}
            >
              <Button type="text" icon={<IconRefresh />}>
                归还
              </Button>
            </Popconfirm>
          )}
          <Popconfirm
            title="确认删除"
            content="确定要删除这条分配记录吗？"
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

  const handleReturn = async (id: number) => {
    await returnAllocation.mutateAsync(id);
    Message.success('归还成功');
  };

  const handleDelete = async (id: number) => {
    await deleteAllocation.mutateAsync(id);
    Message.success('删除成功');
  };

  const handleCreateSubmit = async () => {
    try {
      const values = await createForm.validate();
      await createAllocation.mutateAsync(values);
      Message.success('分配成功');
      setCreateVisible(false);
    } catch (err) {
      // 验证失败
    }
  };

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ margin: 0 }}>分配管理</h1>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space>
          <Select
            placeholder="资产类型"
            value={params.assetType || undefined}
            onChange={(v) => setParams({ assetType: v || '', pageNum: 1 })}
            style={{ width: 140 }}
            allowClear
          >
            <Select.Option value="device">设备</Select.Option>
            <Select.Option value="accessory">配件</Select.Option>
          </Select>
          <Select
            placeholder="状态筛选"
            value={params.status || undefined}
            onChange={(v) => setParams({ status: v || '', pageNum: 1 })}
            style={{ width: 140 }}
            allowClear
          >
            <Select.Option value="reserved">预留</Select.Option>
            <Select.Option value="active">使用中</Select.Option>
            <Select.Option value="returned">已归还</Select.Option>
          </Select>
          <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
            新增分配
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : allocations.length === 0 ? (
        <Empty
          description={params.assetType || params.status ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.assetType && !params.status && (
            <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
              新增分配
            </Button>
          )}
          {(params.assetType || params.status) && (
            <Button onClick={() => setParams({ assetType: '', status: '', pageNum: 1 })}>
              重置筛选
            </Button>
          )}
        </Empty>
      ) : (
        <>
          <Table
            columns={columns}
            data={allocations}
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
        title="新增分配"
        visible={createVisible}
        onOk={handleCreateSubmit}
        onCancel={() => setCreateVisible(false)}
        confirmLoading={createAllocation.isPending}
      >
        <Form form={createForm} layout="vertical">
          <FormItem
            label="资产类型"
            field="assetType"
            rules={[{ required: true, message: '请选择资产类型' }]}
          >
            <Select placeholder="请选择资产类型…" style={{ width: '100%' }}>
              <Select.Option value="device">设备</Select.Option>
              <Select.Option value="accessory">配件</Select.Option>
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
            label="持有方类型"
            field="ownerType"
            initialValue="user"
            rules={[{ required: true, message: '请选择持有方类型' }]}
          >
            <Select placeholder="请选择持有方类型…" style={{ width: '100%' }}>
              <Select.Option value="user">用户</Select.Option>
              <Select.Option value="location">位置</Select.Option>
              <Select.Option value="asset">资产</Select.Option>
            </Select>
          </FormItem>
          <FormItem label="持有方ID" field="ownerId">
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入持有方ID…" />
          </FormItem>
          <FormItem
            label="数量"
            field="quantity"
            initialValue={1}
            rules={[{ required: true, message: '请输入数量' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入数量…" />
          </FormItem>
          <FormItem label="状态" field="status" initialValue="active">
            <Select placeholder="请选择状态…" style={{ width: '100%' }}>
              <Select.Option value="reserved">预留</Select.Option>
              <Select.Option value="active">使用中</Select.Option>
            </Select>
          </FormItem>
          <FormItem label="预计归还日期" field="expectedReturnDate">
            <DatePicker style={{ width: '100%' }} placeholder="请选择预计归还日期…" />
          </FormItem>
          <FormItem label="备注" field="note">
            <Input.TextArea
              placeholder="请输入备注…"
              maxLength={255}
              showWordLimit
              style={{ minHeight: 60 }}
              allowClear
            />
          </FormItem>
        </Form>
      </Modal>
    </Card>
  );
}

export default AllocationList;
