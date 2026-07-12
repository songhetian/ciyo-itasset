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
} from '@arco-design/web-react';
import { IconPlus, IconEdit, IconDelete } from '@arco-design/web-react/icon';
import { useDeptTree, useCreateDept, useUpdateDept, useDeleteDept } from '../../hooks/useDepts';
import type { Dept } from '../../api/dept';

const FormItem = Form.Item;

export function DeptList() {
  const { data, isLoading } = useDeptTree();
  const createDept = useCreateDept();
  const updateDept = useUpdateDept();
  const deleteDept = useDeleteDept();

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [currentDept, setCurrentDept] = useState<Dept | null>(null);
  const [parentDept, setParentDept] = useState<Dept | null>(null);
  const [form] = Form.useForm();

  const deptTree = data?.data || [];

  const handleAddRoot = () => {
    setModalMode('create');
    setParentDept(null);
    setCurrentDept(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleAddChild = (dept: Dept) => {
    setModalMode('create');
    setParentDept(dept);
    setCurrentDept(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (dept: Dept) => {
    setModalMode('edit');
    setCurrentDept(dept);
    setParentDept(null);
    form.setFieldsValue({
      deptName: dept.deptName,
      orderNum: dept.orderNum,
      leader: dept.leader || '',
      phone: dept.phone || '',
      email: dept.email || '',
      status: dept.status,
    });
    setModalVisible(true);
  };

  const handleDelete = async (dept: Dept) => {
    await deleteDept.mutateAsync(dept.id);
    Message.success('删除成功');
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validate();
      if (modalMode === 'create') {
        await createDept.mutateAsync({
          ...values,
          parentId: parentDept?.id || 0,
        });
        Message.success('创建成功');
      } else if (currentDept) {
        await updateDept.mutateAsync({
          id: currentDept.id,
          data: values,
        });
        Message.success('更新成功');
      }
      setModalVisible(false);
    } catch (err) {
      // 验证失败，不处理
    }
  };

  const renderTitle = (props: { node: Dept }) => {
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
          {node.deptName}
          {node.status === '1' && <Tag color="red" style={{ marginLeft: 8 }}>停用</Tag>}
        </span>
        <span>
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
            content={`确定要删除部门 "${node.deptName}" 吗？`}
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
        <h1 style={{ margin: 0 }}>部门管理</h1>
        <Space>
          <Button type="primary" icon={<IconPlus />} onClick={handleAddRoot}>
            新增根部门
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : deptTree.length === 0 ? (
        <Empty description="暂无部门数据">
          <Button type="primary" icon={<IconPlus />} onClick={handleAddRoot}>
            新增根部门
          </Button>
        </Empty>
      ) : (
        <Tree
          data={deptTree}
          keyName="id"
          titleRender={renderTitle}
          defaultExpandAll
          treeDataSimpleMode={false}
          style={{ padding: '8px 0' }}
        />
      )}

      <Modal
        title={modalMode === 'create' ? '新增部门' : '编辑部门'}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={createDept.isPending || updateDept.isPending}
      >
        <Form form={form} layout="vertical">
          {modalMode === 'create' && (
            <FormItem label="上级部门">
              <Input
                value={parentDept ? parentDept.deptName : '顶级部门'}
                disabled
              />
            </FormItem>
          )}
          <FormItem
            label="部门名称"
            field="deptName"
            rules={[{ required: true, message: '请输入部门名称' }]}
          >
            <Input placeholder="请输入部门名称…" maxLength={30} />
          </FormItem>
          <FormItem label="显示排序" field="orderNum" initialValue={0}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </FormItem>
          <FormItem label="负责人" field="leader">
            <Input placeholder="请输入负责人…" maxLength={20} allowClear />
          </FormItem>
          <FormItem label="联系电话" field="phone">
            <Input placeholder="请输入联系电话…" maxLength={11} allowClear />
          </FormItem>
          <FormItem label="邮箱" field="email">
            <Input placeholder="请输入邮箱…" maxLength={50} allowClear />
          </FormItem>
          <FormItem label="状态" field="status" initialValue="0">
            <Select style={{ width: '100%' }}>
              <Select.Option value="0">正常</Select.Option>
              <Select.Option value="1">停用</Select.Option>
            </Select>
          </FormItem>
        </Form>
      </Modal>
    </Card>
  );
}

export default DeptList;
