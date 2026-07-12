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
  InputNumber,
  Radio,
} from '@arco-design/web-react';
import { IconPlus, IconDelete, IconEdit } from '@arco-design/web-react/icon';
import {
  useDictTypes,
  useDeleteDictType,
  useCreateDictType,
  useUpdateDictType,
} from '../../hooks/useDictTypes';
import {
  useDictDatasByType,
  useDeleteDictData,
  useCreateDictData,
  useUpdateDictData,
} from '../../hooks/useDictDatas';
import type { DictType } from '../../api/dict-type';
import type { DictData } from '../../api/dict-data';
import { useSearchParams } from '../../hooks/useSearchParams';
import { formatDateTime } from '../../utils/formatDate';

interface DictTypeListParams {
  keyword: string;
  pageNum: number;
  pageSize: number;
}

interface DictTypeFormData {
  dictName: string;
  dictType: string;
  status: string;
  remark?: string;
}

interface DictDataFormData {
  dictSort: number;
  dictLabel: string;
  dictValue: string;
  cssClass?: string;
  listClass?: string;
  isDefault: string;
  status: string;
  remark?: string;
}

export function DictTypeList() {
  const [params, setParams] = useSearchParams<DictTypeListParams>({
    keyword: '',
    pageNum: 1,
    pageSize: 20,
  });
  const [selectedDictTypeId, setSelectedDictTypeId] = useState<number | null>(null);

  const [dictTypeModalVisible, setDictTypeModalVisible] = useState(false);
  const [dictTypeModalMode, setDictTypeModalMode] = useState<'create' | 'edit'>('create');
  const [editingDictType, setEditingDictType] = useState<DictType | null>(null);
  const [dictTypeForm] = Form.useForm();

  const [dictDataModalVisible, setDictDataModalVisible] = useState(false);
  const [dictDataModalMode, setDictDataModalMode] = useState<'create' | 'edit'>('create');
  const [editingDictData, setEditingDictData] = useState<DictData | null>(null);
  const [dictDataForm] = Form.useForm();

  const { data: dictTypeData, isLoading: isLoadingDictTypes } = useDictTypes({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
  });

  const deleteDictType = useDeleteDictType();
  const createDictType = useCreateDictType();
  const updateDictType = useUpdateDictType();

  const dictTypes = dictTypeData?.data.list || [];
  const total = dictTypeData?.data.total || 0;

  const selectedDictType = dictTypes.find((item) => item.id === selectedDictTypeId)?.dictType || null;

  const { data: dictDataData, isLoading: isLoadingDictDatas } = useDictDatasByType(selectedDictType);

  const deleteDictData = useDeleteDictData();
  const createDictData = useCreateDictData();
  const updateDictData = useUpdateDictData();

  const dictDatas = dictDataData?.data.list || [];

  const handlePageChange = (page: number, size?: number) => {
    setParams({
      pageNum: page,
      ...(size && size !== params.pageSize ? { pageSize: size } : {}),
    });
  };

  const handleSearch = (value: string) => {
    setParams({ keyword: value, pageNum: 1 });
  };

  const handleCreateDictType = () => {
    setDictTypeModalMode('create');
    setEditingDictType(null);
    dictTypeForm.resetFields();
    setDictTypeModalVisible(true);
  };

  const handleEditDictType = (record: DictType) => {
    setDictTypeModalMode('edit');
    setEditingDictType(record);
    dictTypeForm.setFieldsValue(record);
    setDictTypeModalVisible(true);
  };

  const handleSubmitDictType = async () => {
    try {
      const values = (await dictTypeForm.validate()) as DictTypeFormData;

      if (dictTypeModalMode === 'edit' && editingDictType) {
        updateDictType.mutate({ id: editingDictType.id, data: values });
      } else {
        createDictType.mutate(values);
      }
      setDictTypeModalVisible(false);
    } catch (error) {
      // validation failed
    }
  };

  const handleCreateDictData = () => {
    setDictDataModalMode('create');
    setEditingDictData(null);
    dictDataForm.resetFields();
    dictDataForm.setFieldsValue({
      dictSort: 0,
      isDefault: 'N',
      status: '0',
    });
    setDictDataModalVisible(true);
  };

  const handleEditDictData = (record: DictData) => {
    setDictDataModalMode('edit');
    setEditingDictData(record);
    dictDataForm.setFieldsValue(record);
    setDictDataModalVisible(true);
  };

  const handleSubmitDictData = async () => {
    try {
      const values = (await dictDataForm.validate()) as DictDataFormData;

      if (dictDataModalMode === 'edit' && editingDictData) {
        updateDictData.mutate({ id: editingDictData.id, data: { ...values, dictType: selectedDictType! } });
      } else {
        createDictData.mutate({ ...values, dictType: selectedDictType! });
      }
      setDictDataModalVisible(false);
    } catch (error) {
      // validation failed
    }
  };

  const dictTypeColumns = [
    {
      title: '字典名称',
      dataIndex: 'dictName',
      width: 150,
    },
    {
      title: '字典类型',
      dataIndex: 'dictType',
      width: 150,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      render: (status: string) =>
        status === '0' ? (
          <Tag color="green">正常</Tag>
        ) : (
          <Tag color="red">停用</Tag>
        ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 160,
      render: (time: string) => formatDateTime(time),
    },
    {
      title: '操作',
      width: 140,
      fixed: 'right' as const,
      render: (_: unknown, record: DictType) => (
        <Space>
          <Button
            type="text"
            icon={<IconEdit />}
            onClick={() => handleEditDictType(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            content={`确定要删除字典类型 "${record.dictName}" 吗？`}
            onOk={() => deleteDictType.mutate(record.id)}
          >
            <Button type="text" status="danger" icon={<IconDelete />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const dictDataColumns = [
    {
      title: '排序',
      dataIndex: 'dictSort',
      width: 80,
    },
    {
      title: '字典标签',
      dataIndex: 'dictLabel',
      width: 120,
    },
    {
      title: '字典键值',
      dataIndex: 'dictValue',
      width: 120,
    },
    {
      title: '是否默认',
      dataIndex: 'isDefault',
      width: 100,
      render: (isDefault: string) =>
        isDefault === 'Y' ? (
          <Tag color="blue">是</Tag>
        ) : (
          <Tag color="gray">否</Tag>
        ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      render: (status: string) =>
        status === '0' ? (
          <Tag color="green">正常</Tag>
        ) : (
          <Tag color="red">停用</Tag>
        ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 160,
      render: (time: string) => formatDateTime(time),
    },
    {
      title: '操作',
      width: 140,
      fixed: 'right' as const,
      render: (_: unknown, record: DictData) => (
        <Space>
          <Button
            type="text"
            icon={<IconEdit />}
            onClick={() => handleEditDictData(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            content={`确定要删除字典数据 "${record.dictLabel}" 吗？`}
            onOk={() => deleteDictData.mutate(record.id)}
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
    <div style={{ display: 'flex', gap: 16, height: '100%' }}>
      <Card
        style={{ flex: 1, minWidth: 0 }}
        title="字典类型"
        extra={
          <Button type="primary" icon={<IconPlus />} onClick={handleCreateDictType}>
            新增
          </Button>
        }
      >
        <div style={{ marginBottom: 16 }}>
          <Input.Search
            placeholder="搜索字典名称/类型"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: '100%' }}
            allowClear
          />
        </div>

        {isLoadingDictTypes ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin tip="加载中…" />
          </div>
        ) : dictTypes.length === 0 ? (
          <Empty
            description={params.keyword ? '没有找到匹配的结果' : '暂无数据'}
          >
            {!params.keyword && (
              <Button type="primary" onClick={handleCreateDictType}>新增</Button>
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
              columns={dictTypeColumns}
              data={dictTypes}
              rowKey="id"
              pagination={false}
              scroll={{ x: 600 }}
              rowSelection={{
                type: 'radio',
                selectedRowKeys: selectedDictTypeId ? [selectedDictTypeId] : [],
                onChange: (_, selectedRows) => {
                  if (selectedRows.length > 0) {
                    setSelectedDictTypeId(selectedRows[0].id);
                  } else {
                    setSelectedDictTypeId(null);
                  }
                },
              }}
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
      </Card>

      <Card
        style={{ flex: 1, minWidth: 0 }}
        title={selectedDictType ? `字典数据 - ${selectedDictType}` : '字典数据'}
        extra={
          <Button
            type="primary"
            icon={<IconPlus />}
            onClick={handleCreateDictData}
            disabled={!selectedDictType}
          >
            新增
          </Button>
        }
      >
        {!selectedDictType ? (
          <Empty description="请选择一个字典类型" />
        ) : isLoadingDictDatas ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin tip="加载中…" />
          </div>
        ) : dictDatas.length === 0 ? (
          <Empty description="暂无数据">
            <Button type="primary" onClick={handleCreateDictData} disabled={!selectedDictType}>新增</Button>
          </Empty>
        ) : (
          <Table
            columns={dictDataColumns}
            data={dictDatas}
            rowKey="id"
            pagination={false}
            scroll={{ x: 700 }}
          />
        )}
      </Card>

      <Modal
        title={dictTypeModalMode === 'edit' ? '编辑字典类型' : '新增字典类型'}
        visible={dictTypeModalVisible}
        onOk={handleSubmitDictType}
        onCancel={() => setDictTypeModalVisible(false)}
        confirmLoading={createDictType.isPending || updateDictType.isPending}
        autoFocus={false}
        maskClosable={false}
      >
        <Form form={dictTypeForm} layout="vertical">
          <Form.Item
            label="字典名称"
            field="dictName"
            rules={[{ required: true, message: '请输入字典名称' }]}
          >
            <Input placeholder="请输入字典名称…" maxLength={100} allowClear />
          </Form.Item>

          <Form.Item
            label="字典类型"
            field="dictType"
            rules={[{ required: true, message: '请输入字典类型' }]}
          >
            <Input placeholder="请输入字典类型…" maxLength={100} allowClear />
          </Form.Item>

          <Form.Item
            label="状态"
            field="status"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Radio.Group defaultValue="0">
              <Radio value="0">正常</Radio>
              <Radio value="1">停用</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item label="备注" field="remark">
            <Input.TextArea
              placeholder="请输入备注…"
              rows={3}
              maxLength={500}
              allowClear
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={dictDataModalMode === 'edit' ? '编辑字典数据' : '新增字典数据'}
        visible={dictDataModalVisible}
        onOk={handleSubmitDictData}
        onCancel={() => setDictDataModalVisible(false)}
        confirmLoading={createDictData.isPending || updateDictData.isPending}
        autoFocus={false}
        maskClosable={false}
      >
        <Form form={dictDataForm} layout="vertical">
          <Form.Item
            label="排序"
            field="dictSort"
            rules={[{ required: true, message: '请输入排序' }]}
          >
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>

          <Form.Item
            label="字典标签"
            field="dictLabel"
            rules={[{ required: true, message: '请输入字典标签' }]}
          >
            <Input placeholder="请输入字典标签…" maxLength={100} allowClear />
          </Form.Item>

          <Form.Item
            label="字典键值"
            field="dictValue"
            rules={[{ required: true, message: '请输入字典键值' }]}
          >
            <Input placeholder="请输入字典键值…" maxLength={100} allowClear />
          </Form.Item>

          <Form.Item label="样式属性" field="cssClass">
            <Input placeholder="请输入样式属性…" maxLength={100} allowClear />
          </Form.Item>

          <Form.Item label="表格回显样式" field="listClass">
            <Input placeholder="请输入表格回显样式…" maxLength={100} allowClear />
          </Form.Item>

          <Form.Item
            label="是否默认"
            field="isDefault"
            rules={[{ required: true, message: '请选择是否默认' }]}
          >
            <Radio.Group defaultValue="N">
              <Radio value="Y">是</Radio>
              <Radio value="N">否</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            label="状态"
            field="status"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Radio.Group defaultValue="0">
              <Radio value="0">正常</Radio>
              <Radio value="1">停用</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item label="备注" field="remark">
            <Input.TextArea
              placeholder="请输入备注…"
              rows={3}
              maxLength={500}
              allowClear
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default DictTypeList;
