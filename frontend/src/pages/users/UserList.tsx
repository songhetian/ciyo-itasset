import React, { useState } from 'react';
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
  Switch,
} from '@arco-design/web-react';
import { IconPlus, IconSearch, IconDelete, IconEdit, IconLock } from '@arco-design/web-react/icon';
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser, useResetPassword } from '../../hooks/useUsers';
import type { User } from '../../api/user';
import { useSearchParams } from '../../hooks/useSearchParams';

const FormItem = Form.Item;

interface UserListParams {
  keyword: string;
  status: string;
  pageNum: number;
  pageSize: number;
}

export function UserList() {
  const [params, setParams] = useSearchParams<UserListParams>({
    keyword: '',
    status: '',
    pageNum: 1,
    pageSize: 20,
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [form] = Form.useForm();

  const [resetPwdVisible, setResetPwdVisible] = useState(false);
  const [resetPwdUser, setResetPwdUser] = useState<User | null>(null);
  const [resetPwdForm] = Form.useForm();

  const { data, isLoading } = useUsers({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
    status: params.status || undefined,
  });

  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();
  const resetPassword = useResetPassword();

  const users = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '用户名',
      dataIndex: 'userName',
      width: 140,
    },
    {
      title: '昵称',
      dataIndex: 'nickName',
      width: 140,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      width: 180,
    },
    {
      title: '手机号',
      dataIndex: 'phonenumber',
      width: 130,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string, record: User) => {
        const isNormal = status === '0';
        return (
          <Switch
            checked={isNormal}
            checkedText="正常"
            uncheckedText="停用"
            onChange={(checked) => handleStatusChange(record, checked)}
          />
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
      width: 220,
      render: (_: unknown, record: User) => (
        <Space>
          <Button
            type="text"
            icon={<IconEdit />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Button
            type="text"
            icon={<IconLock />}
            onClick={() => handleResetPassword(record)}
          >
            重置密码
          </Button>
          <Popconfirm
            title="确认删除"
            content={`确定要删除用户 "${record.userName}" 吗？`}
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

  const handleSearch = (value: string) => {
    setParams({ keyword: value, pageNum: 1 });
  };

  const handlePageChange = (page: number, size?: number) => {
    setParams({
      pageNum: page,
      ...(size && size !== params.pageSize ? { pageSize: size } : {}),
    });
  };

  const handleAdd = () => {
    setModalMode('create');
    setCurrentUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (user: User) => {
    setModalMode('edit');
    setCurrentUser(user);
    form.setFieldsValue({
      userName: user.userName,
      nickName: user.nickName,
      email: user.email || '',
      phonenumber: user.phonenumber || '',
      status: user.status,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    await deleteUser.mutateAsync(id);
    Message.success('删除成功');
  };

  const handleStatusChange = async (user: User, checked: boolean) => {
    try {
      await updateUser.mutateAsync({
        id: user.id,
        data: { status: checked ? '0' : '1' },
      });
      Message.success(checked ? '已启用' : '已停用');
    } catch (err: any) {
      const msg = err?.response?.data?.msg || err?.message || '服务器异常，请稍后重试';
      Message.error(`状态修改失败：${msg}`);
    }
  };

  const handleResetPassword = (user: User) => {
    setResetPwdUser(user);
    resetPwdForm.resetFields();
    setResetPwdVisible(true);
  };

  const handleResetPwdSubmit = async () => {
    try {
      const values = await resetPwdForm.validate();
      if (resetPwdUser) {
        await resetPassword.mutateAsync({
          id: resetPwdUser.id,
          password: values.password,
        });
        Message.success('密码重置成功');
        setResetPwdVisible(false);
      }
    } catch (err) {
      // 验证失败
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validate();
      if (modalMode === 'create') {
        await createUser.mutateAsync(values);
        Message.success('创建成功');
      } else if (currentUser) {
        await updateUser.mutateAsync({
          id: currentUser.id,
          data: values,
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
          <h1 style={{ margin: 0 }}>用户管理</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space>
          <Input.Search
            placeholder="搜索用户名/昵称"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: 260 }}
            allowClear
          />
          <Select
            placeholder="状态筛选"
            value={params.status || undefined}
            onChange={(v) => setParams({ status: v || '', pageNum: 1 })}
            style={{ width: 140 }}
            allowClear
          >
            <Select.Option value="0">正常</Select.Option>
            <Select.Option value="1">停用</Select.Option>
          </Select>
          <Button type="primary" icon={<IconPlus />} onClick={handleAdd}>
            新增用户
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : users.length === 0 ? (
        <Empty
          description={params.keyword ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && (
            <Button type="primary" onClick={handleAdd}>新增用户</Button>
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
            columns={columns}
            data={users}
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
        title={modalMode === 'create' ? '新增用户' : '编辑用户'}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={createUser.isPending || updateUser.isPending}
      >
        <Form form={form} layout="vertical">
          <FormItem
            label="用户名"
            field="userName"
            rules={[
              { required: true, message: '请输入用户名' },
              { minLength: 2, maxLength: 30, message: '用户名长度为 2-30 个字符' },
            ]}
          >
            <Input placeholder="请输入用户名…" disabled={modalMode === 'edit'} />
          </FormItem>
          <FormItem
            label="昵称"
            field="nickName"
            rules={[
              { required: true, message: '请输入昵称' },
              { minLength: 1, maxLength: 30, message: '昵称长度为 1-30 个字符' },
            ]}
          >
            <Input placeholder="请输入昵称…" />
          </FormItem>
          {modalMode === 'create' && (
            <FormItem
              label="密码"
              field="password"
              rules={[
                { required: true, message: '请输入密码' },
                { minLength: 6, maxLength: 100, message: '密码长度为 6-100 个字符' },
              ]}
            >
              <Input.Password placeholder="请输入密码…" />
            </FormItem>
          )}
          <FormItem label="邮箱" field="email">
            <Input placeholder="请输入邮箱…" allowClear />
          </FormItem>
          <FormItem label="手机号" field="phonenumber">
            <Input placeholder="请输入手机号…" allowClear />
          </FormItem>
          <FormItem label="状态" field="status" initialValue="0">
            <Select style={{ width: '100%' }}>
              <Select.Option value="0">正常</Select.Option>
              <Select.Option value="1">停用</Select.Option>
            </Select>
          </FormItem>
        </Form>
      </Modal>

      <Modal
        title={`重置密码 - ${resetPwdUser?.userName || ''}`}
        visible={resetPwdVisible}
        onOk={handleResetPwdSubmit}
        onCancel={() => setResetPwdVisible(false)}
        confirmLoading={resetPassword.isPending}
      >
        <Form form={resetPwdForm} layout="vertical">
          <FormItem
            label="新密码"
            field="password"
            rules={[
              { required: true, message: '请输入新密码' },
              { minLength: 6, maxLength: 100, message: '密码长度为 6-100 个字符' },
            ]}
          >
            <Input.Password placeholder="请输入新密码…" />
          </FormItem>
          <FormItem
            label="确认新密码"
            field="confirmPassword"
            rules={[
              { required: true, message: '请确认新密码' },
              {
                validator: (value, cb) => {
                  const password = resetPwdForm.getFieldValue('password');
                  if (value && value !== password) {
                    return cb('两次输入的密码不一致');
                  }
                  cb();
                },
              },
            ]}
          >
            <Input.Password placeholder="请确认新密码…" />
          </FormItem>
        </Form>
      </Modal>
    </Card>
  );
}

export default UserList;
