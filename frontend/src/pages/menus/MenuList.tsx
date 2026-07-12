import React, { useState } from 'react';
import {
  Tree,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Card,
  Popconfirm,
  Spin,
  Empty,
  Tag,
  Message,
  Radio,
} from '@arco-design/web-react';
import { IconPlus, IconEdit, IconDelete } from '@arco-design/web-react/icon';
import { useMenuTree, useCreateMenu, useUpdateMenu, useDeleteMenu } from '../../hooks/useMenus';
import type { Menu } from '../../api/menu';

const FormItem = Form.Item;

export function MenuList() {
  const { data, isLoading } = useMenuTree();
  const createMenu = useCreateMenu();
  const updateMenu = useUpdateMenu();
  const deleteMenu = useDeleteMenu();

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [currentMenu, setCurrentMenu] = useState<Menu | null>(null);
  const [parentMenu, setParentMenu] = useState<Menu | null>(null);
  const [form] = Form.useForm();
  const [menuType, setMenuType] = useState<'M' | 'C' | 'F'>('M');

  const menuTree = data?.data || [];

  const handleAddRoot = () => {
    setModalMode('create');
    setParentMenu(null);
    setCurrentMenu(null);
    setMenuType('M');
    form.resetFields();
    setModalVisible(true);
  };

  const handleAddChild = (menu: Menu) => {
    setModalMode('create');
    setParentMenu(menu);
    setCurrentMenu(null);
    setMenuType('C');
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (menu: Menu) => {
    setModalMode('edit');
    setCurrentMenu(menu);
    setParentMenu(null);
    setMenuType(menu.menuType);
    form.setFieldsValue({
      menuName: menu.menuName,
      orderNum: menu.orderNum,
      path: menu.path,
      component: menu.component,
      query: menu.query,
      isFrame: menu.isFrame,
      isCache: menu.isCache,
      menuType: menu.menuType,
      visible: menu.visible,
      status: menu.status,
      perms: menu.perms,
      icon: menu.icon,
      remark: menu.remark || '',
    });
    setModalVisible(true);
  };

  const handleDelete = async (menu: Menu) => {
    await deleteMenu.mutateAsync(menu.id);
    Message.success('删除成功');
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validate();
      if (modalMode === 'create') {
        await createMenu.mutateAsync({
          ...values,
          parentId: parentMenu?.id || 0,
        });
        Message.success('创建成功');
      } else if (currentMenu) {
        await updateMenu.mutateAsync({
          id: currentMenu.id,
          data: values,
        });
        Message.success('更新成功');
      }
      setModalVisible(false);
    } catch (err) {
      // 验证失败，不处理
    }
  };

  const getMenuTypeTag = (type: string) => {
    const map: Record<string, { text: string; color: string }> = {
      M: { text: '目录', color: 'blue' },
      C: { text: '菜单', color: 'green' },
      F: { text: '按钮', color: 'orange' },
    };
    const item = map[type] || { text: type, color: 'gray' };
    return <Tag color={item.color}>{item.text}</Tag>;
  };

  const renderTitle = (props: { node: Menu }) => {
    const { node } = props;
    return (
      <span
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          paddingRight: 8,
        }}
      >
        <span>
          {node.icon && <span style={{ marginRight: 8 }}>{node.icon}</span>}
          {node.menuName}
          <span style={{ marginLeft: 8 }}>{getMenuTypeTag(node.menuType)}</span>
          {node.status === '1' && <Tag color="red" style={{ marginLeft: 8 }}>停用</Tag>}
        </span>
        <span>
          {node.menuType !== 'F' && (
            <Button
              type="text"
              size="mini"
              icon={<IconPlus />}
              onClick={(e) => {
                e.stopPropagation();
                handleAddChild(node);
              }}
            >
              新增
            </Button>
          )}
          <Button
            type="text"
            size="mini"
            icon={<IconEdit />}
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(node);
            }}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            content={`确定要删除菜单 "${node.menuName}" 吗？`}
            onOk={() => handleDelete(node)}
          >
            <Button
              type="text"
              size="mini"
              status="danger"
              icon={<IconDelete />}
              onClick={(e) => e.stopPropagation()}
            >
              删除
            </Button>
          </Popconfirm>
        </span>
      </span>
    );
  };

  return (
    <Card>
      <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>菜单管理</h1>
        <Space>
          <Button type="primary" icon={<IconPlus />} onClick={handleAddRoot}>
            新增菜单
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : menuTree.length === 0 ? (
        <Empty description="暂无菜单数据">
          <Button type="primary" icon={<IconPlus />} onClick={handleAddRoot}>
            新增菜单
          </Button>
        </Empty>
      ) : (
        <Tree
          data={menuTree}
          keyName="id"
          titleRender={renderTitle}
          defaultExpandAll
          treeDataSimpleMode={false}
          style={{ padding: '8px 0' }}
        />
      )}

      <Modal
        title={modalMode === 'create' ? '新增菜单' : '编辑菜单'}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={createMenu.isPending || updateMenu.isPending}
        style={{ width: 600 }}
      >
        <Form form={form} layout="vertical">
          {modalMode === 'create' && (
            <FormItem label="上级菜单">
              <Input
                value={parentMenu ? parentMenu.menuName : '顶级菜单'}
                disabled
              />
            </FormItem>
          )}
          <FormItem label="菜单类型" field="menuType" initialValue={menuType}>
            <Radio.Group
              onChange={(value) => setMenuType(value as 'M' | 'C' | 'F')}
            >
              <Radio value="M">目录</Radio>
              <Radio value="C">菜单</Radio>
              <Radio value="F">按钮</Radio>
            </Radio.Group>
          </FormItem>
          <FormItem
            label="菜单名称"
            field="menuName"
            rules={[{ required: true, message: '请输入菜单名称' }]}
          >
            <Input placeholder="请输入菜单名称…" maxLength={50} />
          </FormItem>
          <FormItem label="显示排序" field="orderNum" initialValue={0}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </FormItem>
          {menuType !== 'F' && (
            <FormItem label="路由地址" field="path">
              <Input placeholder="请输入路由地址…" maxLength={200} allowClear />
            </FormItem>
          )}
          {menuType === 'C' && (
            <FormItem label="组件路径" field="component">
              <Input placeholder="请输入组件路径…" maxLength={255} allowClear />
            </FormItem>
          )}
          {menuType === 'C' && (
            <FormItem label="路由参数" field="query">
              <Input placeholder="请输入路由参数…" maxLength={255} allowClear />
            </FormItem>
          )}
          {menuType === 'C' && (
            <FormItem label="是否外链" field="isFrame" initialValue="1">
              <Select style={{ width: '100%' }}>
                <Select.Option value="1">是</Select.Option>
                <Select.Option value="0">否</Select.Option>
              </Select>
            </FormItem>
          )}
          {menuType === 'C' && (
            <FormItem label="是否缓存" field="isCache" initialValue="0">
              <Select style={{ width: '100%' }}>
                <Select.Option value="0">不缓存</Select.Option>
                <Select.Option value="1">缓存</Select.Option>
              </Select>
            </FormItem>
          )}
          {menuType !== 'F' && (
            <FormItem label="菜单图标" field="icon">
              <Input placeholder="请输入图标名称…" maxLength={100} allowClear />
            </FormItem>
          )}
          {menuType === 'F' && (
            <FormItem label="权限标识" field="perms">
              <Input placeholder="请输入权限标识…" maxLength={100} allowClear />
            </FormItem>
          )}
          {menuType !== 'F' && (
            <FormItem label="是否显示" field="visible" initialValue="0">
              <Select style={{ width: '100%' }}>
                <Select.Option value="0">显示</Select.Option>
                <Select.Option value="1">隐藏</Select.Option>
              </Select>
            </FormItem>
          )}
          <FormItem label="菜单状态" field="status" initialValue="0">
            <Select style={{ width: '100%' }}>
              <Select.Option value="0">正常</Select.Option>
              <Select.Option value="1">停用</Select.Option>
            </Select>
          </FormItem>
          <FormItem label="备注" field="remark">
            <Input.TextArea placeholder="请输入备注…" maxLength={500} autoSize={{ minRows: 2, maxRows: 4 }} />
          </FormItem>
        </Form>
      </Modal>
    </Card>
  );
}

export default MenuList;
