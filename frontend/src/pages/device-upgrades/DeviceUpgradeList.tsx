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
  Input,
} from '@arco-design/web-react';
import {
  IconPlus,
  IconDelete,
} from '@arco-design/web-react/icon';
import {
  useDeviceUpgrades,
  useCreateDeviceUpgrade,
  useDeleteDeviceUpgrade,
} from '../../hooks/useDeviceUpgrades';
import type { DeviceUpgrade, OperationType } from '../../api/device-upgrade';
import { useSearchParams } from '../../hooks/useSearchParams';

const FormItem = Form.Item;

export const OPERATION_TYPE_MAP: Record<OperationType, { text: string; color: string }> = {
  ADD: { text: '增加', color: 'green' },
  REPLACE: { text: '替换', color: 'arcoblue' },
  REMOVE: { text: '移除', color: 'gray' },
};

interface DeviceUpgradeListParams {
  deviceId: string;
  operationType: string;
  pageNum: number;
  pageSize: number;
}

export function DeviceUpgradeList() {
  const [params, setParams] = useSearchParams<DeviceUpgradeListParams>({
    deviceId: '',
    operationType: '',
    pageNum: 1,
    pageSize: 20,
  });

  const [createVisible, setCreateVisible] = useState(false);
  const [createForm] = Form.useForm();

  const { data, isLoading } = useDeviceUpgrades({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    deviceId: params.deviceId ? Number(params.deviceId) : undefined,
    operationType: params.operationType || undefined,
  });

  const createUpgrade = useCreateDeviceUpgrade();
  const deleteUpgrade = useDeleteDeviceUpgrade();

  const upgrades = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80,
    },
    {
      title: '设备ID',
      dataIndex: 'deviceId',
      width: 100,
    },
    {
      title: '操作类型',
      dataIndex: 'operationType',
      width: 100,
      render: (type: OperationType) => {
        const info = OPERATION_TYPE_MAP[type];
        return info ? <Tag color={info.color}>{info.text}</Tag> : type;
      },
    },
    {
      title: '配件ID',
      dataIndex: 'accessoryId',
      width: 100,
    },
    {
      title: '原配件ID',
      dataIndex: 'originalAccessoryId',
      width: 120,
      render: (id: number | null) => id || '-',
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      width: 80,
    },
    {
      title: '备注',
      dataIndex: 'note',
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 180,
    },
    {
      title: '操作',
      width: 100,
      render: (_: unknown, record: DeviceUpgrade) => (
        <Popconfirm
          title="确认删除"
          content="确定要删除这条升级记录吗？"
          onOk={() => handleDelete(record.id)}
        >
          <Button type="text" status="danger" icon={<IconDelete />}>
            删除
          </Button>
        </Popconfirm>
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

  const handleDelete = async (id: number) => {
    await deleteUpgrade.mutateAsync(id);
    Message.success('删除成功');
  };

  const handleCreateSubmit = async () => {
    try {
      const values = await createForm.validate();
      await createUpgrade.mutateAsync(values);
      Message.success('升级记录创建成功');
      setCreateVisible(false);
    } catch (err) {
      // 验证失败
    }
  };

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ margin: 0 }}>设备升级</h1>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space>
          <InputNumber
            placeholder="设备ID"
            value={params.deviceId ? Number(params.deviceId) : undefined}
            onChange={(val) => setParams({ deviceId: val ? String(val) : '', pageNum: 1 })}
            style={{ width: 140 }}
            allowClear
          />
          <Select
            placeholder="操作类型"
            value={params.operationType || undefined}
            onChange={(v) => setParams({ operationType: v || '', pageNum: 1 })}
            style={{ width: 140 }}
            allowClear
          >
            <Select.Option value="ADD">增加</Select.Option>
            <Select.Option value="REPLACE">替换</Select.Option>
            <Select.Option value="REMOVE">移除</Select.Option>
          </Select>
          <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
            新增升级
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : upgrades.length === 0 ? (
        <Empty
          description={params.deviceId || params.operationType ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.deviceId && !params.operationType && (
            <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
              新增升级
            </Button>
          )}
          {(params.deviceId || params.operationType) && (
            <Button onClick={() => setParams({ deviceId: '', operationType: '', pageNum: 1 })}>
              重置筛选
            </Button>
          )}
        </Empty>
      ) : (
        <>
          <Table
            columns={columns}
            data={upgrades}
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
        title="新增设备升级"
        visible={createVisible}
        onOk={handleCreateSubmit}
        onCancel={() => setCreateVisible(false)}
        confirmLoading={createUpgrade.isPending}
      >
        <Form form={createForm} layout="vertical">
          <FormItem
            label="设备ID"
            field="deviceId"
            rules={[{ required: true, message: '请输入设备ID' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入设备ID…" />
          </FormItem>
          <FormItem
            label="操作类型"
            field="operationType"
            rules={[{ required: true, message: '请选择操作类型' }]}
          >
            <Select placeholder="请选择操作类型…" style={{ width: '100%' }}>
              <Select.Option value="ADD">增加配件</Select.Option>
              <Select.Option value="REPLACE">替换配件</Select.Option>
              <Select.Option value="REMOVE">移除配件</Select.Option>
            </Select>
          </FormItem>
          <FormItem
            label="配件ID"
            field="accessoryId"
            rules={[{ required: true, message: '请输入配件ID' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入配件ID…" />
          </FormItem>
          <FormItem label="原配件ID（替换时需要）" field="originalAccessoryId">
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入原配件ID…" />
          </FormItem>
          <FormItem
            label="数量"
            field="quantity"
            initialValue={1}
            rules={[{ required: true, message: '请输入数量' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入数量…" />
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

export default DeviceUpgradeList;
