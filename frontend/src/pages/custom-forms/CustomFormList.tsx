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
} from '@arco-design/web-react';
import { IconPlus, IconDelete, IconEdit } from '@arco-design/web-react/icon';
import {
  useCustomForms,
  useDeleteCustomForm,
  useCreateCustomForm,
  useUpdateCustomForm,
} from '../../hooks/useCustomForms';
import type { CustomForm } from '../../api/custom-form';
import { useSearchParams } from '../../hooks/useSearchParams';

import { formatDateTime } from '../../utils/formatDate';
const FORM_TYPE_OPTIONS = [
  { label: '设备', value: 'device' },
  { label: '配件', value: 'accessory' },
  { label: '维修', value: 'repair' },
  { label: '故障', value: 'fault' },
  { label: '盘点', value: 'stocktake' },
];

interface CustomFormFormData {
  formName: string;
  formCode: string;
  formType?: string;
  status?: string;
}

interface CustomFormListParams {
  keyword: string;
  formType: string;
  pageNum: number;
  pageSize: number;
}

export function CustomFormList() {
  const [params, setParams] = useSearchParams<CustomFormListParams>({
    keyword: '',
    formType: '',
    pageNum: 1,
    pageSize: 20,
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingItem, setEditingItem] = useState<CustomForm | null>(null);
  const [form] = Form.useForm();

  const { data, isLoading } = useCustomForms({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    formType: params.formType || undefined,
    keyword: params.keyword || undefined,
  });

  const deleteCustomForm = useDeleteCustomForm();
  const createCustomForm = useCreateCustomForm();
  const updateCustomForm = useUpdateCustomForm();

  const list = data?.data.list || [];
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
      keyword: '',
      formType: '',
      pageNum: 1,
    });
  };

  const handleCreate = () => {
    setModalMode('create');
    setEditingItem(null);
    form.resetFields();
    form.setFieldsValue({
      status: '0',
    });
    setModalVisible(true);
  };

  const handleEdit = (record: CustomForm) => {
    setModalMode('edit');
    setEditingItem(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = (await form.validate()) as CustomFormFormData;

      if (modalMode === 'edit' && editingItem) {
        updateCustomForm.mutate({ id: editingItem.id, data: values });
      } else {
        createCustomForm.mutate(values);
      }
      setModalVisible(false);
    } catch (error) {
      // validation failed
    }
  };

  const columns = [
    {
      title: '表单名称',
      dataIndex: 'formName',
      width: 200,
    },
    {
      title: '表单编码',
      dataIndex: 'formCode',
      width: 180,
    },
    {
      title: '业务类型',
      dataIndex: 'formType',
      width: 120,
      render: (type: string | null) => {
        if (!type) return '-';
        const option = FORM_TYPE_OPTIONS.find((o) => o.value === type);
        return option ? option.label : type;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) =>
        status === '0' ? (
          <Tag color="green">启用</Tag>
        ) : (
          <Tag color="gray">停用</Tag>
        ),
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
      render: (_: unknown, record: CustomForm) => (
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
            content={`确定要删除表单 "${record.formName}" 吗？`}
            onOk={() => deleteCustomForm.mutate(record.id)}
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
        <h1 style={{ margin: 0 }}>自定义表单管理</h1>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="表单名称/编码"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            style={{ width: 200 }}
            allowClear
          />
          <Select
            placeholder="业务类型"
            value={params.formType || undefined}
            onChange={(v) => setParams({ formType: v || '' })}
            style={{ width: 140 }}
            options={FORM_TYPE_OPTIONS}
            allowClear
          />
          <Button type="primary" onClick={handleSearch}>
            查询
          </Button>
          <Button onClick={handleReset}>重置</Button>
          <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
            新增表单
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : list.length === 0 ? (
        <Empty
          description={params.keyword || params.formType ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && !params.formType && (
            <Button type="primary" onClick={handleCreate}>新增表单</Button>
          )}
          {(params.keyword || params.formType) && (
            <Button onClick={handleReset}>
              重置筛选
            </Button>
          )}
        </Empty>
      ) : (
        <>
          <Table
            columns={columns}
            data={list}
            rowKey="id"
            pagination={false}
            scroll={{ x: 900 }}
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
        title={modalMode === 'edit' ? '编辑自定义表单' : '新增自定义表单'}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={createCustomForm.isPending || updateCustomForm.isPending}
        autoFocus={false}
        maskClosable={false}
        style={{ width: 500 }}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="表单名称"
            field="formName"
            rules={[{ required: true, message: '请输入表单名称' }]}
          >
            <Input placeholder="请输入表单名称…" maxLength={100} allowClear />
          </Form.Item>

          <Form.Item
            label="表单编码"
            field="formCode"
            rules={[{ required: true, message: '请输入表单编码' }]}
          >
            <Input placeholder="请输入表单编码…" maxLength={100} allowClear />
          </Form.Item>

          <Form.Item label="业务类型" field="formType">
            <Select
              placeholder="请选择业务类型…"
              options={FORM_TYPE_OPTIONS}
              allowClear
            />
          </Form.Item>

          <Form.Item label="状态" field="status">
            <Select
              style={{ width: '100%' }}
              options={[
                { label: '启用', value: '0' },
                { label: '停用', value: '1' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

export default CustomFormList;
