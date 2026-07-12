import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Input,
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
  List,
} from '@arco-design/web-react';
import {
  IconPlus,
  IconSearch,
  IconDelete,
  IconEdit,
  IconDragDotVertical,
} from '@arco-design/web-react/icon';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useModels, useCreateModel, useUpdateModel, useDeleteModel } from '../../hooks/useModels';
import type { Model, ModelAccessoryInput } from '../../api/model';
import { useSearchParams } from '../../hooks/useSearchParams';

const FormItem = Form.Item;

interface SortableAccessoryItemProps {
  id: string;
  accessory: {
    accessoryId: number;
    accessoryName: string;
    assetNumber: string;
    quantity: number;
  };
  onQuantityChange: (accessoryId: number, quantity: number) => void;
  onRemove: (accessoryId: number) => void;
}

function SortableAccessoryItem({
  id,
  accessory,
  onQuantityChange,
  onRemove,
}: SortableAccessoryItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="sortable-accessory-item"
    >
      <div style={{ display: 'flex', alignItems: 'center', padding: '8px 12px', border: '1px solid var(--color-border-2)', borderRadius: 4, marginBottom: 8, background: 'var(--color-fill-2)' }}>
        <span
          {...attributes}
          {...listeners}
          style={{ cursor: 'grab', marginRight: 12, color: 'var(--color-text-3)' }}
        >
          <IconDragDotVertical />
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 500 }}>{accessory.accessoryName}</div>
          <div style={{ fontSize: 12, color: 'var(--color-text-3)' }}>
            编号: {accessory.assetNumber}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ color: 'var(--color-text-2)' }}>数量:</span>
          <InputNumber
            min={1}
            value={accessory.quantity}
            onChange={(val) => onQuantityChange(accessory.accessoryId, val || 1)}
            style={{ width: 80 }}
          />
          <Button
            type="text"
            status="danger"
            icon={<IconDelete />}
            onClick={() => onRemove(accessory.accessoryId)}
            aria-label="删除"
          />
        </div>
      </div>
    </div>
  );
}

interface ModelListParams {
  keyword: string;
  categoryId: string;
  pageNum: number;
  pageSize: number;
}

export function ModelList() {
  const [params, setParams] = useSearchParams<ModelListParams>({
    keyword: '',
    categoryId: '',
    pageNum: 1,
    pageSize: 20,
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [currentModel, setCurrentModel] = useState<Model | null>(null);
  const [form] = Form.useForm();
  const [selectedAccessories, setSelectedAccessories] = useState<
    Array<{
      accessoryId: number;
      accessoryName: string;
      assetNumber: string;
      quantity: number;
    }>
  >([]);
  const [accessorySelectVisible, setAccessorySelectVisible] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const { data, isLoading } = useModels({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
    categoryId: params.categoryId ? Number(params.categoryId) : undefined,
  });

  const createModel = useCreateModel();
  const updateModel = useUpdateModel();
  const deleteModel = useDeleteModel();

  const models = data?.data.list || [];
  const total = data?.data.total || 0;

  const accessoryOptions = useMemo(
    () => [
      { value: 1, label: 'CPU - Intel i7', assetNumber: 'ACC-CPU-001' },
      { value: 2, label: '内存 - 16GB DDR4', assetNumber: 'ACC-RAM-001' },
      { value: 3, label: '硬盘 - 512GB SSD', assetNumber: 'ACC-SSD-001' },
      { value: 4, label: '显卡 - RTX 4060', assetNumber: 'ACC-GPU-001' },
      { value: 5, label: '显示器 - 27寸', assetNumber: 'ACC-MON-001' },
    ],
    []
  );

  const categoryOptions = [
    { value: 1, label: '台式机' },
    { value: 2, label: '笔记本' },
    { value: 3, label: '服务器' },
  ];

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setSelectedAccessories((items) => {
        const oldIndex = items.findIndex((item) => `acc-${item.accessoryId}` === active.id);
        const newIndex = items.findIndex((item) => `acc-${item.accessoryId}` === over.id);
        if (oldIndex === -1 || newIndex === -1) return items;
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const columns = [
    {
      title: '型号名称',
      dataIndex: 'name',
      width: 200,
    },
    {
      title: '型号编号',
      dataIndex: 'modelNumber',
      width: 160,
    },
    {
      title: '分类',
      dataIndex: 'categoryId',
      width: 120,
      render: (categoryId: number) => {
        const cat = categoryOptions.find((c) => c.value === categoryId);
        return cat ? cat.label : '-';
      },
    },
    {
      title: '配件组合',
      dataIndex: 'accessories',
      render: (accessories: Model['accessories']) => {
        if (!accessories || accessories.length === 0) return '-';
        return (
          <Space wrap>
            {accessories.map((acc) => (
              <Tag key={acc.accessoryId} color="blue">
                {acc.accessory.name}
                {acc.quantity > 1 ? `×${acc.quantity}` : ''}
              </Tag>
            ))}
          </Space>
        );
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 180,
    },
    {
      title: '操作',
      width: 160,
      render: (_: unknown, record: Model) => (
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
            content={`确定要删除型号 "${record.name}" 吗？`}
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

  const handleSearch = () => {
    setParams({ pageNum: 1 });
  };

  const handlePageChange = (page: number, size?: number) => {
    setParams({
      pageNum: page,
      ...(size && size !== params.pageSize ? { pageSize: size } : {}),
    });
  };

  const handleAdd = () => {
    setModalMode('create');
    setCurrentModel(null);
    setSelectedAccessories([]);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (model: Model) => {
    setModalMode('edit');
    setCurrentModel(model);
    setSelectedAccessories(
      model.accessories.map((acc) => ({
        accessoryId: acc.accessoryId,
        accessoryName: acc.accessory.name,
        assetNumber: acc.accessory.assetNumber,
        quantity: acc.quantity,
      }))
    );
    form.setFieldsValue({
      name: model.name,
      modelNumber: model.modelNumber || '',
      categoryId: model.categoryId,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    await deleteModel.mutateAsync(id);
    Message.success('删除成功');
  };

  const handleAddAccessory = (accessoryId: number) => {
    const exists = selectedAccessories.find((a) => a.accessoryId === accessoryId);
    if (exists) {
      Message.warning('该配件已在列表中');
      return;
    }
    const option = accessoryOptions.find((o) => o.value === accessoryId);
    if (option) {
      setSelectedAccessories([
        ...selectedAccessories,
        {
          accessoryId: option.value,
          accessoryName: option.label,
          assetNumber: option.assetNumber,
          quantity: 1,
        },
      ]);
    }
    setAccessorySelectVisible(false);
  };

  const handleQuantityChange = (accessoryId: number, quantity: number) => {
    setSelectedAccessories((prev) =>
      prev.map((item) =>
        item.accessoryId === accessoryId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveAccessory = (accessoryId: number) => {
    setSelectedAccessories((prev) =>
      prev.filter((item) => item.accessoryId !== accessoryId)
    );
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validate();
      const accessoryData: ModelAccessoryInput[] = selectedAccessories.map(
        (acc) => ({
          accessoryId: acc.accessoryId,
          quantity: acc.quantity,
        })
      );

      if (modalMode === 'create') {
        await createModel.mutateAsync({
          ...values,
          accessories: accessoryData,
        });
        Message.success('创建成功');
      } else if (currentModel) {
        await updateModel.mutateAsync({
          id: currentModel.id,
          data: { ...values, accessories: accessoryData },
        });
        Message.success('更新成功');
      }
      setModalVisible(false);
    } catch (err) {
      // 验证失败
    }
  };

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>型号管理</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space>
          <Input.Search
            placeholder="搜索型号名称/编号"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: 260 }}
            allowClear
          />
          <Select
            placeholder="分类筛选"
            value={params.categoryId ? Number(params.categoryId) : undefined}
            onChange={(v) => setParams({ categoryId: v ? String(v) : '', pageNum: 1 })}
            style={{ width: 160 }}
            allowClear
          >
            {categoryOptions.map((cat) => (
              <Select.Option key={cat.value} value={cat.value}>
                {cat.label}
              </Select.Option>
            ))}
          </Select>
          <Button type="primary" icon={<IconPlus />} onClick={handleAdd}>
            新增型号
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : models.length === 0 ? (
        <Empty
          description={params.keyword || params.categoryId ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && !params.categoryId && (
            <Button type="primary" onClick={handleAdd}>新增型号</Button>
          )}
          {(params.keyword || params.categoryId) && (
            <Button onClick={() => setParams({ keyword: '', categoryId: '', pageNum: 1 })}>
              重置筛选
            </Button>
          )}
        </Empty>
      ) : (
        <>
          <Table
            columns={columns}
            data={models}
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
        title={modalMode === 'create' ? '新增型号' : '编辑型号'}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={createModel.isPending || updateModel.isPending}
        style={{ width: 700 }}
      >
        <Form form={form} layout="vertical">
          <FormItem
            label="分类"
            field="categoryId"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select placeholder="请选择分类…" style={{ width: '100%' }}>
              {categoryOptions.map((cat) => (
                <Select.Option key={cat.value} value={cat.value}>
                  {cat.label}
                </Select.Option>
              ))}
            </Select>
          </FormItem>
          <FormItem label="型号名称" field="name">
            <Input placeholder="留空则自动生成（配件组合名称）" allowClear />
          </FormItem>
          <FormItem label="型号编号" field="modelNumber">
            <Input placeholder="请输入型号编号…" allowClear maxLength={100} />
          </FormItem>

          <FormItem label="配件组合（拖拽调整顺序）">
            <div style={{ marginBottom: 12 }}>
              <Button
                type="primary"
                icon={<IconPlus />}
                onClick={() => setAccessorySelectVisible(true)}
              >
                添加配件
              </Button>
            </div>
            {selectedAccessories.length === 0 ? (
              <Empty
                description="暂无配件，点击上方按钮添加"
                style={{ padding: '20px 0' }}
              />
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={selectedAccessories.map((a) => `acc-${a.accessoryId}`)}
                  strategy={verticalListSortingStrategy}
                >
                  <List style={{ background: 'var(--color-fill-1)', padding: 12, borderRadius: 4 }}>
                    {selectedAccessories.map((acc) => (
                      <SortableAccessoryItem
                        key={`acc-${acc.accessoryId}`}
                        id={`acc-${acc.accessoryId}`}
                        accessory={acc}
                        onQuantityChange={handleQuantityChange}
                        onRemove={handleRemoveAccessory}
                      />
                    ))}
                  </List>
                </SortableContext>
              </DndContext>
            )}
          </FormItem>
        </Form>
      </Modal>

      <Modal
        title="选择配件"
        visible={accessorySelectVisible}
        onCancel={() => setAccessorySelectVisible(false)}
        footer={null}
      >
        <List
          dataSource={accessoryOptions.filter(
            (opt) => !selectedAccessories.find((a) => a.accessoryId === opt.value)
          )}
          render={(item) => (
            <List.Item
              key={item.value}
              action={
                <Button
                  type="primary"
                  size="small"
                  onClick={() => handleAddAccessory(item.value)}
                >
                  添加
                </Button>
              }
            >
              <List.Item.Meta
                title={item.label}
                description={`编号: ${item.assetNumber}`}
              />
            </List.Item>
          )}
        />
      </Modal>
    </Card>
  );
}

export default ModelList;
