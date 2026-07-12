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
} from '@arco-design/web-react';
import { IconPlus, IconSearch, IconDelete, IconEdit, IconLock } from '@arco-design/web-react/icon';
import { useRoles, useCreateRole, useUpdateRole, useDeleteRole } from '../../hooks/useRoles';
import { RolePermissionModal } from './RolePermissionModal';
import type { Role } from '../../api/role';
import { useSearchParams } from '../../hooks/useSearchParams';

const FormItem = Form.Item;

interface RoleListParams {
  keyword: string;
  status: string;
  pageNum: number;
  pageSize: number;
}

export function RoleList() {
  const [params, setParams] = useSearchParams<RoleListParams>({
    keyword: '',
    status: '',
    pageNum: 1,
    pageSize: 20,
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [currentRole, setCurrentRole] = useState<Role | null>(null);
  const [form] = Form.useForm();

  const [permModalVisible, setPermModalVisible] = useState(false);
  const [permRole, setPermRole] = useState<Role | null>(null);

  const { data, isLoading } = useRoles({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
    status: params.status || undefined,
  });

  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();

  const roles = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '角色名称',
      dataIndex: 'roleName',
      width: 160,
    },
    {
      title: '角色标识',
      dataIndex: 'roleKey',
      width: 160,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => {
        const isNormal = status === '0';
        return <Tag color={isNormal ? 'green' : 'red'}>{isNormal ? '正常' : '停用'}</Tag>;
      },
    },
    {
      title: '备注',
      dataIndex: 'remark',
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 180,
    },
    {
      title: '操作',
      width: 200,
      render: (_: unknown, record: Role) => (
        <Space>
          <Button
            type="text"
            icon={<IconLock />}
            onClick={() => handlePermission(record)}
          >
            权限
          </Button>
          <Button
            type="text"
            icon={<IconEdit />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            content={`确定要删除角色 "${record.roleName}" 吗？`}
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
    setCurrentRole(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (role: Role) => {
    setModalMode('edit');
    setCurrentRole(role);
    form.setFieldsValue({
      roleName: role.roleName,
      roleKey: role.roleKey,
      status: role.status,
      remark: role.remark || '',
    });
    setModalVisible(true);
  };

  const handlePermission = (role: Role) => {
    setPermRole(role);
    setPermModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    await deleteRole.mutateAsync(id);
    Message.success('删除成功');
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validate();
      if (modalMode === 'create') {
        await createRole.mutateAsync(values);
        Message.success('创建成功');
      } else if (currentRole) {
        await updateRole.mutateAsync({
          id: currentRole.id,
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
          <h1 style={{ margin: 0 }}>角色管理</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space>
          <Input.Search
            placeholder="搜索角色名称/标识"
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
            新增角色
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : roles.length === 0 ? (
        <Empty
          description={params.keyword || params.status ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && !params.status && (
            <Button type="primary" onClick={handleAdd}>新增角色</Button>
          )}
          {(params.keyword || params.status) && (
            <Button onClick={() => setParams({ keyword: '', status: '', pageNum: 1 })}>
              重置筛选
            </Button>
          )}
        </Empty>
      ) : (
        <>
          <Table
            columns={columns}
            data={roles}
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
        title={modalMode === 'create' ? '新增角色' : '编辑角色'}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={createRole.isPending || updateRole.isPending}
      >
        <Form form={form} layout="vertical">
          <FormItem
            label="角色名称"
            field="roleName"
            rules={[
              { required: true, message: '请输入角色名称' },
              { minLength: 2, maxLength: 50, message: '角色名称长度为 2-50 个字符' },
            ]}
          >
            <Input placeholder="请输入角色名称…" />
          </FormItem>
          <FormItem
            label="角色标识"
            field="roleKey"
            rules={[
              { required: true, message: '请输入角色标识' },
              { minLength: 2, maxLength: 50, message: '角色标识长度为 2-50 个字符' },
            ]}
          >
            <Input placeholder="请输入角色标识（如 admin）…" disabled={modalMode === 'edit'} />
          </FormItem>
          <FormItem label="状态" field="status" initialValue="0">
            <Select style={{ width: '100%' }}>
              <Select.Option value="0">正常</Select.Option>
              <Select.Option value="1">停用</Select.Option>
            </Select>
          </FormItem>
          <FormItem label="备注" field="remark">
            <Input.TextArea placeholder="请输入备注…" maxLength={500} allowClear style={{ minHeight: 80 }} />
          </FormItem>
        </Form>
      </Modal>

      <RolePermissionModal
        visible={permModalVisible}
        roleId={permRole?.id || null}
        roleName={permRole?.roleName || ''}
        onClose={() => setPermModalVisible(false)}
      />
    </Card>
  );
}

export default RoleList;
