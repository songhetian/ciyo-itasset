import { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Space,
  Card,
  Pagination,
  Popconfirm,
  Spin,
  Empty,
  Modal,
  Form,
  Tag,
  Select,
  Radio,
} from '@arco-design/web-react';
import { IconPlus, IconDelete, IconEdit } from '@arco-design/web-react/icon';
import {
  useConfigs,
  useDeleteConfig,
  useCreateConfig,
  useUpdateConfig,
} from '../../hooks/useConfigs';
import type { Config } from '../../api/config';
import { useSearchParams } from '../../hooks/useSearchParams';

import { formatDateTime } from '../../utils/formatDate';
interface ConfigFormData {
  configName: string;
  configKey: string;
  configValue: string;
  configType: string;
  remark?: string;
}

interface ConfigListParams {
  configName: string;
  configKey: string;
  configType: string;
  pageNum: number;
  pageSize: number;
}

export function ConfigList() {
  const [params, setParams] = useSearchParams<ConfigListParams>({
    configName: '',
    configKey: '',
    configType: '',
    pageNum: 1,
    pageSize: 20,
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingConfig, setEditingConfig] = useState<Config | null>(null);
  const [form] = Form.useForm();

  const { data, isLoading } = useConfigs({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    configName: params.configName || undefined,
    configKey: params.configKey || undefined,
    configType: params.configType || undefined,
  });

  const deleteConfig = useDeleteConfig();
  const createConfig = useCreateConfig();
  const updateConfig = useUpdateConfig();

  const configs = data?.data.list || [];
  const total = data?.data.total || 0;

  const handlePageChange = (page: number, size?: number) => {
    setParams({
      pageNum: page,
      ...(size && size !== params.pageSize ? { pageSize: size } : {}),
    });
  };

  const handleSearch = () => {
    setParams({ pageNum: 1 });
  };

  const handleReset = () => {
    setParams({
      configName: '',
      configKey: '',
      configType: '',
      pageNum: 1,
    });
  };

  const handleCreate = () => {
    setModalMode('create');
    setEditingConfig(null);
    form.resetFields();
    form.setFieldsValue({
      configType: 'N',
    });
    setModalVisible(true);
  };

  const handleEdit = (record: Config) => {
    setModalMode('edit');
    setEditingConfig(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = (await form.validate()) as ConfigFormData;

      if (modalMode === 'edit' && editingConfig) {
        updateConfig.mutate({ id: editingConfig.id, data: values });
      } else {
        createConfig.mutate(values);
      }
      setModalVisible(false);
    } catch (error) {
      // validation failed
    }
  };

  const columns = [
    {
      title: '参数名称',
      dataIndex: 'configName',
      width: 150,
    },
    {
      title: '参数键名',
      dataIndex: 'configKey',
      width: 180,
    },
    {
      title: '参数键值',
      dataIndex: 'configValue',
      width: 200,
      ellipsis: true,
    },
    {
      title: '类型',
      dataIndex: 'configType',
      width: 100,
      render: (type: string) =>
        type === 'Y' ? (
          <Tag color="blue">系统</Tag>
        ) : (
          <Tag color="green">普通</Tag>
        ),
    },
    {
      title: '系统内置',
      dataIndex: 'configType',
      key: 'isSystem',
      width: 100,
      render: (type: string) => (type === 'Y' ? '是' : '否'),
    },
    {
      title: '备注',
      dataIndex: 'remark',
      ellipsis: true,
      render: (remark: string | null) => remark || '-',
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 160,
      render: (time: string | null) =>
        formatDateTime(time),
    },
    {
      title: '操作',
      width: 140,
      fixed: 'right' as const,
      render: (_: unknown, record: Config) => (
        <Space>
          <Button
            type="text"
            icon={<IconEdit />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            content={`确定要删除参数 "${record.configName}" 吗？`}
            onOk={() => deleteConfig.mutate(record.id)}
          >
            <Button type="text" status="danger" icon={<IconDelete />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ margin: 0 }}>参数配置</h1>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="参数名称"
            value={params.configName}
            onChange={(v) => setParams({ configName: v })}
            style={{ width: 180 }}
            allowClear
          />
          <Input
            placeholder="参数键名"
            value={params.configKey}
            onChange={(v) => setParams({ configKey: v })}
            style={{ width: 180 }}
            allowClear
          />
          <Select
            placeholder="类型"
            value={params.configType || undefined}
            onChange={(v) => setParams({ configType: v || '' })}
            style={{ width: 140 }}
            allowClear
          >
            <Select.Option value="N">普通</Select.Option>
            <Select.Option value="Y">系统</Select.Option>
          </Select>
          <Button type="primary" onClick={handleSearch}>
            搜索
          </Button>
          <Button onClick={handleReset}>重置</Button>
          <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
            新增
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : configs.length === 0 ? (
        <Empty
          description={params.configName || params.configKey || params.configType ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.configName && !params.configKey && !params.configType && (
            <Button type="primary" onClick={handleCreate}>新增</Button>
          )}
          {(params.configName || params.configKey || params.configType) && (
            <Button onClick={handleReset}>
              重置筛选
            </Button>
          )}
        </Empty>
      ) : (
        <>
          <Table
            columns={columns}
            data={configs}
            rowKey="id"
            pagination={false}
            scroll={{ x: 1200 }}
          />
          <div style={{ marginTop: 16, textAlign: 'right' }}>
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
        title={modalMode === 'edit' ? '编辑参数配置' : '新增参数配置'}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={createConfig.isPending || updateConfig.isPending}
        autoFocus={false}
        maskClosable={false}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="参数名称"
            field="configName"
            rules={[{ required: true, message: '请输入参数名称' }]}
          >
            <Input placeholder="请输入参数名称…" maxLength={100} allowClear />
          </Form.Item>

          <Form.Item
            label="参数键名"
            field="configKey"
            rules={[{ required: true, message: '请输入参数键名' }]}
          >
            <Input placeholder="请输入参数键名…" maxLength={100} allowClear />
          </Form.Item>

          <Form.Item
            label="参数键值"
            field="configValue"
            rules={[{ required: true, message: '请输入参数键值' }]}
          >
            <Input.TextArea
              placeholder="请输入参数键值…"
              rows={3}
              maxLength={500}
              allowClear
            />
          </Form.Item>

          <Form.Item
            label="类型"
            field="configType"
            rules={[{ required: true, message: '请选择类型' }]}
          >
            <Radio.Group defaultValue="N">
              <Radio value="N">普通</Radio>
              <Radio value="Y">系统</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item label="备注" field="remark">
            <Input.TextArea
              placeholder="请输入备注…"
              rows={2}
              maxLength={500}
              allowClear
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

export default ConfigList;
