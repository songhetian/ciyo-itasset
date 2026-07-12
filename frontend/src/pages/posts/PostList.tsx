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
  Select,
  Tag,
  Modal,
  Form,
  InputNumber,
  Radio,
} from '@arco-design/web-react';
import { IconPlus, IconDelete, IconEdit } from '@arco-design/web-react/icon';
import { usePosts, useDeletePost, useCreatePost, useUpdatePost } from '../../hooks/usePosts';
import type { Post, CreatePostRequest } from '../../api/post';
import { useSearchParams } from '../../hooks/useSearchParams';
import { formatDateTime } from '../../utils/formatDate';

const FormItem = Form.Item;

interface PostListParams {
  keyword: string;
  status: string;
  pageNum: number;
  pageSize: number;
}

export function PostList() {
  const [params, setParams] = useSearchParams<PostListParams>({
    keyword: '',
    status: '',
    pageNum: 1,
    pageSize: 20,
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [form] = Form.useForm();

  const { data, isLoading } = usePosts({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
    status: params.status || undefined,
  });

  const deletePost = useDeletePost();
  const createPost = useCreatePost();
  const updatePost = useUpdatePost();

  const posts = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '岗位编码',
      dataIndex: 'postCode',
      width: 150,
    },
    {
      title: '岗位名称',
      dataIndex: 'postName',
      width: 180,
    },
    {
      title: '显示顺序',
      dataIndex: 'postSort',
      width: 100,
    },
    {
      title: '岗位级别',
      dataIndex: 'level',
      width: 100,
    },
    {
      title: '领导岗位',
      dataIndex: 'leaderPost',
      width: 100,
      render: (val: number) => (val === 1 ? '是' : '否'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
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
      width: 180,
      render: (time: string) => formatDateTime(time),
    },
    {
      title: '操作',
      width: 160,
      fixed: 'right' as const,
      render: (_: unknown, record: Post) => (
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
            content={`确定要删除岗位 "${record.postName}" 吗？`}
            onOk={() => deletePost.mutate(record.id)}
          >
            <Button type="text" status="danger" icon={<IconDelete />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handlePageChange = (page: number, size?: number) => {
    setParams({
      pageNum: page,
      ...(size && size !== params.pageSize ? { pageSize: size } : {}),
    });
  };

  const handleSearch = (value: string) => {
    setParams({ keyword: value, pageNum: 1 });
  };

  const handleCreate = () => {
    setEditingPost(null);
    form.resetFields();
    form.setFieldsValue({
      status: '0',
      leaderPost: 0,
      postSort: 0,
      level: 1,
    });
    setModalVisible(true);
  };

  const handleEdit = (record: Post) => {
    setEditingPost(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validate();
      const data: CreatePostRequest = {
        postCode: values.postCode,
        postName: values.postName,
        postSort: values.postSort,
        level: values.level,
        leaderPost: values.leaderPost,
        status: values.status,
        remark: values.remark,
      };

      if (editingPost) {
        updatePost.mutate({ id: editingPost.id, data });
      } else {
        createPost.mutate(data);
      }
      setModalVisible(false);
    } catch (error) {
      // validation failed
    }
  };

  const isSubmitting = createPost.isPending || updatePost.isPending;

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>岗位管理</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space wrap>
          <Input.Search
            placeholder="搜索岗位名称/编码"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: 240 }}
            allowClear
          />
          <Select
            placeholder="状态筛选"
            style={{ width: 140 }}
            value={params.status || undefined}
            onChange={(v) => setParams({ status: v || '', pageNum: 1 })}
            allowClear
          >
            <Select.Option value="0">正常</Select.Option>
            <Select.Option value="1">停用</Select.Option>
          </Select>
          <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
            新增岗位
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : posts.length === 0 ? (
        <Empty
          description={params.keyword || params.status ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && !params.status && (
            <Button type="primary" onClick={handleCreate}>新增岗位</Button>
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
            data={posts}
            rowKey="id"
            pagination={false}
            scroll={{ x: 1200 }}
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
        title={editingPost ? '编辑岗位' : '新增岗位'}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={isSubmitting}
        maskClosable={false}
      >
        <Form form={form} layout="vertical">
          <FormItem
            label="岗位编码"
            field="postCode"
            rules={[{ required: true, message: '请输入岗位编码' }]}
          >
            <Input placeholder="请输入岗位编码…" maxLength={64} allowClear />
          </FormItem>

          <FormItem
            label="岗位名称"
            field="postName"
            rules={[{ required: true, message: '请输入岗位名称' }]}
          >
            <Input placeholder="请输入岗位名称…" maxLength={100} allowClear />
          </FormItem>

          <FormItem
            label="显示顺序"
            field="postSort"
            rules={[{ required: true, message: '请输入显示顺序' }]}
          >
            <InputNumber style={{ width: '100%' }} placeholder="请输入显示顺序…" min={0} />
          </FormItem>

          <FormItem
            label="岗位级别"
            field="level"
            rules={[{ required: true, message: '请输入岗位级别' }]}
          >
            <InputNumber style={{ width: '100%' }} placeholder="请输入岗位级别…" min={1} />
          </FormItem>

          <FormItem
            label="领导岗位"
            field="leaderPost"
            rules={[{ required: true, message: '请选择是否领导岗位' }]}
          >
            <Radio.Group>
              <Radio value={0}>否</Radio>
              <Radio value={1}>是</Radio>
            </Radio.Group>
          </FormItem>

          <FormItem
            label="状态"
            field="status"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Radio.Group>
              <Radio value="0">正常</Radio>
              <Radio value="1">停用</Radio>
            </Radio.Group>
          </FormItem>

          <FormItem label="备注" field="remark">
            <Input.TextArea
              placeholder="请输入备注…"
              rows={3}
              maxLength={500}
              allowClear
            />
          </FormItem>
        </Form>
      </Modal>
    </Card>
  );
}

export default PostList;
