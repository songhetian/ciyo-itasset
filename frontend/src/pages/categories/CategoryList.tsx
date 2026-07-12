import { useState, useMemo } from 'react';
import {
  Tabs,
  Button,
  Input,
  Space,
  Card,
  Tree,
  Modal,
  Form,
  Popconfirm,
  Spin,
  Empty,
  Tag,
} from '@arco-design/web-react';
import {
  IconPlus,
  IconDelete,
  IconEdit,
  IconFolder,
  IconFile,
} from '@arco-design/web-react/icon';
import { useCategoryTree, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../../hooks/useCategories';
import type { Category, CategoryType } from '../../api/category';

const FormItem = Form.Item;

interface TreeNodeData {
  key: string;
  title: React.ReactNode;
  children?: TreeNodeData[];
  _raw?: Category;
}

const categoryTypeOptions: { value: CategoryType; label: string }[] = [
  { value: 'ACCESSORY', label: '配件分类' },
  { value: 'DEVICE', label: '设备分类' },
];

function buildTree(categories: Category[]): TreeNodeData[] {
  const map = new Map<number, TreeNodeData>();
  const roots: TreeNodeData[] = [];

  categories.forEach((cat) => {
    map.set(cat.id, {
      key: String(cat.id),
      title: cat.name,
      _raw: cat,
      children: [],
    });
  });

  categories.forEach((cat) => {
    const node = map.get(cat.id)!;
    if (cat.parentId && map.has(cat.parentId)) {
      const parent = map.get(cat.parentId)!;
      parent.children = parent.children || [];
      parent.children.push(node);
    } else if (!cat.parentId) {
      roots.push(node);
    }
  });

  return roots;
}

export function CategoryList() {
  const [activeTab, setActiveTab] = useState<CategoryType>('ACCESSORY');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [parentId, setParentId] = useState<number | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [form] = Form.useForm();

  const { data: treeData, isLoading } = useCategoryTree(activeTab);
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const categories = treeData?.data || [];

  const treeNodes = useMemo(() => {
    const nodes = buildTree(categories);
    return nodes.map((node) => renderTreeNode(node));
  }, [categories]);

  function renderTreeNode(node: TreeNodeData): TreeNodeData {
    const raw = node._raw;
    return {
      key: node.key,
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
          <span style={{ flex: 1 }}>{node.title}</span>
          {raw?.code && (
            <Tag color="arcoblue" size="small">{raw.code}</Tag>
          )}
          <Space size="mini">
            <Button
              type="text"
              size="mini"
              icon={<IconPlus />}
              onClick={(e) => {
                e.stopPropagation();
                openCreateModal(raw!.id);
              }}
            >
              子分类
            </Button>
            <Button
              type="text"
              size="mini"
              icon={<IconEdit />}
              onClick={(e) => {
                e.stopPropagation();
                openEditModal(raw!);
              }}
            >
              编辑
            </Button>
            <Popconfirm
              title="确认删除"
              content={`确定要删除分类 "${raw?.name}" 吗？`}
              onOk={(e) => {
                e?.stopPropagation();
                deleteCategory.mutate(raw!.id);
              }}
            >
              <Button
                type="text"
                status="danger"
                size="mini"
                icon={<IconDelete />}
                onClick={(e) => e.stopPropagation()}
              >
                删除
              </Button>
            </Popconfirm>
          </Space>
        </div>
      ),
      children: node.children?.map(renderTreeNode),
      _raw: raw,
    };
  }

  const openCreateModal = (parent: number | null = null) => {
    setModalMode('create');
    setParentId(parent);
    setEditingCategory(null);
    form.resetFields();
    setModalVisible(true);
  };

  const openEditModal = (category: Category) => {
    setModalMode('edit');
    setEditingCategory(category);
    form.setFieldsValue({
      name: category.name,
      code: category.code || '',
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validate();
      const data = {
        name: values.name,
        code: values.code || undefined,
        categoryType: activeTab,
        parentId: modalMode === 'create' ? parentId : undefined,
      };

      if (modalMode === 'create') {
        createCategory.mutate(data as any);
      } else if (editingCategory) {
        updateCategory.mutate({ id: editingCategory.id, data: { name: values.name, code: values.code || undefined } });
      }
      setModalVisible(false);
    } catch (error) {
      // validation failed
    }
  };

  const tabItems = categoryTypeOptions.map((opt) => ({
    key: opt.value,
    title: opt.label,
    children: (
      <div style={{ marginTop: 20 }}>
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin tip="加载中…" />
          </div>
        ) : categories.length === 0 ? (
          <Empty description="暂无分类">
            <Button type="primary" icon={<IconPlus />} onClick={() => openCreateModal(null)}>
              新增根分类
            </Button>
          </Empty>
        ) : (
          <Tree
            data={treeNodes as any}
            defaultExpandAll
            blockNode
            showLine
            icons={{
              folder: <IconFolder />,
              file: <IconFile />,
            }}
          />
        )}
      </div>
    ),
  }));

  return (
    <Card>
      <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>分类管理</h1>
        <Space>
          <Input.Search
            placeholder="搜索分类名称"
            style={{ width: 240 }}
            allowClear
          />
          <Button type="primary" icon={<IconPlus />} onClick={() => openCreateModal(null)}>
            新增根分类
          </Button>
        </Space>
      </div>

      <Tabs
        activeTab={activeTab}
        onChangeTab={(key) => setActiveTab(key as CategoryType)}
        type="card"
      >
        {tabItems.map((item) => (
          <Tabs.TabPane key={item.key} title={item.title}>
            {item.children}
          </Tabs.TabPane>
        ))}
      </Tabs>

      <Modal
        title={modalMode === 'create' ? (parentId ? '新增子分类' : '新增根分类') : '编辑分类'}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={createCategory.isPending || updateCategory.isPending}
      >
        <Form form={form} layout="vertical">
          <FormItem
            label="分类名称"
            field="name"
            rules={[{ required: true, message: '请输入分类名称' }]}
          >
            <Input placeholder="请输入分类名称…" maxLength={255} allowClear />
          </FormItem>
          <FormItem label="分类编码" field="code">
            <Input placeholder="请输入分类编码…" maxLength={50} allowClear />
          </FormItem>
        </Form>
      </Modal>
    </Card>
  );
}

export default CategoryList;
