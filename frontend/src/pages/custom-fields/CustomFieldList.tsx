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
  InputNumber,
  Switch,
} from '@arco-design/web-react';
import { IconPlus, IconDelete, IconEdit } from '@arco-design/web-react/icon';
import {
  useCustomFields,
  useDeleteCustomField,
  useCreateCustomField,
  useUpdateCustomField,
} from '../../hooks/useCustomFields';
import type { CustomField } from '../../api/custom-field';
import { useSearchParams } from '../../hooks/useSearchParams';

import { formatDateTime } from '../../utils/formatDate';
const FIELD_TYPE_OPTIONS = [
  { label: '单行输入', value: 'input' },
  { label: '多行文本', value: 'textarea' },
  { label: '数字', value: 'number' },
  { label: '日期', value: 'date' },
  { label: '下拉选择', value: 'select' },
];

interface CustomFieldFormData {
  formId: number;
  fieldKey: string;
  fieldLabel: string;
  fieldType: string;
  fieldProps?: string;
  fieldRules?: string;
  fieldSort?: number;
  isRequired?: string;
  isUnique?: string;
  isSearch?: string;
  isEdit?: string;
  isShow?: string;
}

interface CustomFieldListParams {
  keyword: string;
  formId: string;
  pageNum: number;
  pageSize: number;
}

export function CustomFieldList() {
  const [params, setParams] = useSearchParams<CustomFieldListParams>({
    keyword: '',
    formId: '',
    pageNum: 1,
    pageSize: 20,
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingItem, setEditingItem] = useState<CustomField | null>(null);
  const [form] = Form.useForm();

  const { data, isLoading } = useCustomFields({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    formId: params.formId ? Number(params.formId) : undefined,
    keyword: params.keyword || undefined,
  });

  const deleteCustomField = useDeleteCustomField();
  const createCustomField = useCreateCustomField();
  const updateCustomField = useUpdateCustomField();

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
      formId: '',
      pageNum: 1,
    });
  };

  const handleCreate = () => {
    setModalMode('create');
    setEditingItem(null);
    form.resetFields();
    form.setFieldsValue({
      fieldType: 'input',
      fieldSort: 0,
      isRequired: '0',
      isUnique: '0',
      isSearch: '0',
      isEdit: '1',
      isShow: '1',
    });
    setModalVisible(true);
  };

  const handleEdit = (record: CustomField) => {
    setModalMode('edit');
    setEditingItem(record);
    form.setFieldsValue({
      ...record,
      formId: record.formId,
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = (await form.validate()) as CustomFieldFormData;

      if (modalMode === 'edit' && editingItem) {
        updateCustomField.mutate({ id: editingItem.id, data: values });
      } else {
        createCustomField.mutate(values);
      }
      setModalVisible(false);
    } catch (error) {
      // validation failed
    }
  };

  const columns = [
    {
      title: '字段名称',
      dataIndex: 'fieldLabel',
      width: 150,
    },
    {
      title: '字段编码',
      dataIndex: 'fieldKey',
      width: 150,
    },
    {
      title: '字段类型',
      dataIndex: 'fieldType',
      width: 120,
      render: (type: string) => {
        const option = FIELD_TYPE_OPTIONS.find((o) => o.value === type);
        return option ? option.label : type;
      },
    },
    {
      title: '所属表单',
      dataIndex: 'formId',
      width: 100,
    },
    {
      title: '是否必填',
      dataIndex: 'isRequired',
      width: 100,
      render: (val: string) =>
        val === '1' ? (
          <Tag color="red">是</Tag>
        ) : (
          <Tag color="gray">否</Tag>
        ),
    },
    {
      title: '排序',
      dataIndex: 'fieldSort',
      width: 80,
    },
    {
      title: '状态',
      dataIndex: 'isShow',
      width: 100,
      render: (val: string) =>
        val === '1' ? (
          <Tag color="green">启用</Tag>
        ) : (
          <Tag color="gray">禁用</Tag>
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
      render: (_: unknown, record: CustomField) => (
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
            content={`确定要删除字段 "${record.fieldLabel}" 吗？`}
            onOk={() => deleteCustomField.mutate(record.id)}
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
        <h1 style={{ margin: 0 }}>自定义字段管理</h1>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="字段名称/编码"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            style={{ width: 200 }}
            allowClear
          />
          <InputNumber
            placeholder="表单ID"
            value={params.formId ? Number(params.formId) : undefined}
            onChange={(v) => setParams({ formId: v ? String(v) : '' })}
            style={{ width: 140 }}
            min={1}
          />
          <Button type="primary" onClick={handleSearch}>
            查询
          </Button>
          <Button onClick={handleReset}>重置</Button>
          <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
            新增字段
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : list.length === 0 ? (
        <Empty
          description={params.keyword || params.formId ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && !params.formId && (
            <Button type="primary" onClick={handleCreate}>新增字段</Button>
          )}
          {(params.keyword || params.formId) && (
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
        title={modalMode === 'edit' ? '编辑自定义字段' : '新增自定义字段'}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={createCustomField.isPending || updateCustomField.isPending}
        autoFocus={false}
        maskClosable={false}
        style={{ width: 600 }}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="所属表单ID"
            field="formId"
            rules={[{ required: true, message: '请输入所属表单ID' }]}
          >
            <InputNumber placeholder="请输入所属表单ID…" style={{ width: '100%' }} min={1} />
          </Form.Item>

          <Form.Item
            label="字段名称"
            field="fieldLabel"
            rules={[{ required: true, message: '请输入字段名称' }]}
          >
            <Input placeholder="请输入字段名称…" maxLength={100} allowClear />
          </Form.Item>

          <Form.Item
            label="字段编码"
            field="fieldKey"
            rules={[{ required: true, message: '请输入字段编码' }]}
          >
            <Input placeholder="请输入字段编码…" maxLength={50} allowClear />
          </Form.Item>

          <Form.Item
            label="字段类型"
            field="fieldType"
            rules={[{ required: true, message: '请选择字段类型' }]}
          >
            <Select placeholder="请选择字段类型…" options={FIELD_TYPE_OPTIONS} />
          </Form.Item>

          <Form.Item label="排序" field="fieldSort">
            <InputNumber placeholder="排序" style={{ width: '100%' }} min={0} />
          </Form.Item>

          <Form.Item label="字段属性(JSON)" field="fieldProps">
            <Input.TextArea
              placeholder="请输入字段属性，JSON格式…"
              rows={3}
              maxLength={2000}
              allowClear
            />
          </Form.Item>

          <Form.Item label="校验规则(JSON)" field="fieldRules">
            <Input.TextArea
              placeholder="请输入校验规则，JSON格式…"
              rows={3}
              maxLength={2000}
              allowClear
            />
          </Form.Item>

          <Space wrap>
            <Form.Item label="是否必填" field="isRequired">
              <Select
                style={{ width: 120 }}
                options={[
                  { label: '否', value: '0' },
                  { label: '是', value: '1' },
                ]}
              />
            </Form.Item>

            <Form.Item label="是否唯一" field="isUnique">
              <Select
                style={{ width: 120 }}
                options={[
                  { label: '否', value: '0' },
                  { label: '是', value: '1' },
                ]}
              />
            </Form.Item>

            <Form.Item label="可搜索" field="isSearch">
              <Select
                style={{ width: 120 }}
                options={[
                  { label: '否', value: '0' },
                  { label: '是', value: '1' },
                ]}
              />
            </Form.Item>
          </Space>

          <Space wrap>
            <Form.Item label="可编辑" field="isEdit">
              <Select
                style={{ width: 120 }}
                options={[
                  { label: '否', value: '0' },
                  { label: '是', value: '1' },
                ]}
              />
            </Form.Item>

            <Form.Item label="列表显示" field="isShow">
              <Select
                style={{ width: 120 }}
                options={[
                  { label: '否', value: '0' },
                  { label: '是', value: '1' },
                ]}
              />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </Card>
  );
}

export default CustomFieldList;
