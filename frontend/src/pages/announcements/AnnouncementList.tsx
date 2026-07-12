import { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Space,
  Card,
  Pagination,
  Tag,
  Popconfirm,
  Spin,
  Empty,
  Select,
  Modal,
  Form,
} from '@arco-design/web-react';
import { IconPlus, IconDelete, IconEdit } from '@arco-design/web-react/icon';
import {
  useAnnouncements,
  useDeleteAnnouncement,
  useCreateAnnouncement,
  useUpdateAnnouncement,
} from '../../hooks/useAnnouncements';
import type { Announcement } from '../../api/announcement';
import { useSearchParams } from '../../hooks/useSearchParams';

import { formatDateTime } from '../../utils/formatDate';
export const ANNOUNCEMENT_PRIORITY_MAP: Record<string, { text: string; color: string }> = {
  L: { text: '低', color: 'gray' },
  M: { text: '中', color: 'arcoblue' },
  H: { text: '高', color: 'orange' },
};

export const ANNOUNCEMENT_CATEGORY_MAP: Record<string, { text: string; color: string }> = {
  '1': { text: '通知', color: 'arcoblue' },
  '2': { text: '消息', color: 'purple' },
};

export const ANNOUNCEMENT_STATUS_MAP: Record<string, { text: string; color: string }> = {
  '0': { text: '未发布', color: 'gray' },
  '1': { text: '已发布', color: 'green' },
  '2': { text: '已撤销', color: 'gray' },
};

const FormItem = Form.Item;

interface AnnouncementListParams {
  keyword: string;
  sendStatus: string;
  msgCategory: string;
  pageNum: number;
  pageSize: number;
}

export function AnnouncementList() {
  const [params, setParams] = useSearchParams<AnnouncementListParams>({
    keyword: '',
    sendStatus: '',
    msgCategory: '',
    pageNum: 1,
    pageSize: 20,
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [form] = Form.useForm();

  const { data, isLoading } = useAnnouncements({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
    sendStatus: params.sendStatus || undefined,
    msgCategory: params.msgCategory || undefined,
  });

  const deleteAnnouncement = useDeleteAnnouncement();
  const createAnnouncement = useCreateAnnouncement();
  const updateAnnouncement = useUpdateAnnouncement();

  const announcements = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '标题',
      dataIndex: 'title',
      width: 240,
      ellipsis: true,
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      width: 100,
      render: (priority: string | null) => {
        if (!priority) return '-';
        const config = ANNOUNCEMENT_PRIORITY_MAP[priority];
        return config ? <Tag color={config.color}>{config.text}</Tag> : priority;
      },
    },
    {
      title: '消息分类',
      dataIndex: 'msgCategory',
      width: 100,
      render: (category: string | null) => {
        if (!category) return '-';
        const config = ANNOUNCEMENT_CATEGORY_MAP[category];
        return config ? <Tag color={config.color}>{config.text}</Tag> : category;
      },
    },
    {
      title: '发送状态',
      dataIndex: 'sendStatus',
      width: 100,
      render: (status: string | null) => {
        if (!status) return '-';
        const config = ANNOUNCEMENT_STATUS_MAP[status];
        return config ? <Tag color={config.color}>{config.text}</Tag> : status;
      },
    },
    {
      title: '发送人',
      dataIndex: 'sender',
      width: 120,
      render: (sender: string | null) => sender || '-',
    },
    {
      title: '发送时间',
      dataIndex: 'sendTime',
      width: 180,
      render: (time: string | null) =>
        formatDateTime(time),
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
      render: (_: unknown, record: Announcement) => (
        <Space>
          <Button
            type="text"
            icon={<IconEdit />}
            onClick={() => openEditModal(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            content={`确定要删除公告 "${record.title}" 吗？`}
            onOk={() => deleteAnnouncement.mutate(record.id)}
          >
            <Button type="text" status="danger" icon={<IconDelete />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const openCreateModal = () => {
    setEditingAnnouncement(null);
    form.resetFields();
    setModalVisible(true);
  };

  const openEditModal = (announcement: Announcement) => {
    setEditingAnnouncement(announcement);
    form.setFieldsValue({
      title: announcement.title,
      content: announcement.content,
      priority: announcement.priority,
      msgCategory: announcement.msgCategory,
      sendStatus: announcement.sendStatus,
      sender: announcement.sender,
      sendTime: announcement.sendTime,
      remark: announcement.remark,
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validate();
      const data = {
        title: values.title,
        content: values.content,
        priority: values.priority,
        msgCategory: values.msgCategory,
        sendStatus: values.sendStatus,
        sender: values.sender,
        sendTime: values.sendTime,
        remark: values.remark,
      };

      if (editingAnnouncement) {
        updateAnnouncement.mutate({ id: editingAnnouncement.id, data });
      } else {
        createAnnouncement.mutate(data);
      }
      setModalVisible(false);
    } catch (error) {
      // validation failed
    }
  };

  const handlePageChange = (page: number, size?: number) => {
    setParams({
      pageNum: page,
      ...(size && size !== params.pageSize ? { pageSize: size } : {}),
    });
  };

  const handleSearch = (value: string) => {
    setParams({ keyword: value, pageNum: 1 });
  };

  const isSubmitting = createAnnouncement.isPending || updateAnnouncement.isPending;
  const modalTitle = editingAnnouncement ? '编辑公告' : '新增公告';

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>通知公告管理</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space wrap>
          <Input.Search
            placeholder="搜索标题"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: 240 }}
            allowClear
          />
          <Select
            placeholder="发送状态"
            value={params.sendStatus || undefined}
            onChange={(v) => setParams({ sendStatus: v || '', pageNum: 1 })}
            style={{ width: 120 }}
            allowClear
          >
            {Object.entries(ANNOUNCEMENT_STATUS_MAP).map(([key, val]) => (
              <Select.Option key={key} value={key}>
                {val.text}
              </Select.Option>
            ))}
          </Select>
          <Select
            placeholder="消息分类"
            value={params.msgCategory || undefined}
            onChange={(v) => setParams({ msgCategory: v || '', pageNum: 1 })}
            style={{ width: 120 }}
            allowClear
          >
            {Object.entries(ANNOUNCEMENT_CATEGORY_MAP).map(([key, val]) => (
              <Select.Option key={key} value={key}>
                {val.text}
              </Select.Option>
            ))}
          </Select>
          <Button type="primary" icon={<IconPlus />} onClick={openCreateModal}>
            新增公告
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : announcements.length === 0 ? (
        <Empty
          description={params.keyword ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && (
            <Button type="primary" onClick={openCreateModal}>新增公告</Button>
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
            data={announcements}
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
        title={modalTitle}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText="保存"
        cancelText="取消"
        confirmLoading={isSubmitting}
        style={{ width: 600 }}
      >
        <Form form={form} layout="vertical">
          <FormItem
            label="标题"
            field="title"
            rules={[{ required: true, message: '请输入标题' }]}
          >
            <Input placeholder="请输入标题…" maxLength={200} allowClear />
          </FormItem>

          <FormItem label="内容" field="content">
            <Input.TextArea
              placeholder="请输入内容…"
              rows={6}
              maxLength={2000}
              allowClear
            />
          </FormItem>

          <FormItem label="优先级" field="priority">
            <Select placeholder="请选择优先级…" allowClear>
              <Select.Option value="L">低</Select.Option>
              <Select.Option value="M">中</Select.Option>
              <Select.Option value="H">高</Select.Option>
            </Select>
          </FormItem>

          <FormItem label="消息分类" field="msgCategory">
            <Select placeholder="请选择消息分类…" allowClear>
              <Select.Option value="1">通知</Select.Option>
              <Select.Option value="2">消息</Select.Option>
            </Select>
          </FormItem>

          <FormItem label="发送状态" field="sendStatus">
            <Select placeholder="请选择发送状态…" allowClear>
              <Select.Option value="0">未发布</Select.Option>
              <Select.Option value="1">已发布</Select.Option>
              <Select.Option value="2">已撤销</Select.Option>
            </Select>
          </FormItem>

          <FormItem label="发送人" field="sender">
            <Input placeholder="请输入发送人…" maxLength={50} allowClear />
          </FormItem>

          <FormItem label="发送时间" field="sendTime">
            <Input placeholder="请输入发送时间…" allowClear />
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

export default AnnouncementList;
