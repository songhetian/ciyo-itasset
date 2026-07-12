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
  Tag,
  Select,
} from '@arco-design/web-react';
import { IconDelete } from '@arco-design/web-react/icon';
import { useMsgs, useDeleteMsg } from '../../hooks/useMsgs';
import type { Msg } from '../../api/msg';
import { useSearchParams } from '../../hooks/useSearchParams';
import { formatDateTime } from '../../utils/formatDate';

export const MSG_TYPE_MAP: Record<string, { text: string; color: string }> = {
  '1': { text: '短信', color: 'purple' },
  '2': { text: '邮件', color: 'arcoblue' },
  '3': { text: '微信', color: 'green' },
};

export const MSG_SEND_STATUS_MAP: Record<string, { text: string; color: string }> = {
  '0': { text: '未推送', color: 'gray' },
  '1': { text: '成功', color: 'green' },
  '2': { text: '失败', color: 'gray' },
};

interface MsgListParams {
  keyword: string;
  type: string;
  sendStatus: string;
  pageNum: number;
  pageSize: number;
}

export function MsgList() {
  const [params, setParams] = useSearchParams<MsgListParams>({
    keyword: '',
    type: '',
    sendStatus: '',
    pageNum: 1,
    pageSize: 20,
  });

  const { data, isLoading } = useMsgs({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
    type: params.type || undefined,
    sendStatus: params.sendStatus || undefined,
  });

  const deleteMsg = useDeleteMsg();

  const msgs = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '消息ID',
      dataIndex: 'msgId',
      width: 150,
      render: (msgId: string | null) => msgId || '-',
    },
    {
      title: '标题',
      dataIndex: 'title',
      width: 200,
      ellipsis: true,
      render: (title: string | null) => title || '-',
    },
    {
      title: '内容',
      dataIndex: 'content',
      ellipsis: true,
      render: (content: string | null) => content || '-',
    },
    {
      title: '接收者',
      dataIndex: 'receiver',
      width: 180,
      ellipsis: true,
      render: (receiver: string | null) => receiver || '-',
    },
    {
      title: '消息类型',
      dataIndex: 'type',
      width: 100,
      render: (type: string | null) => {
        if (!type) return '-';
        const info = MSG_TYPE_MAP[type] || { text: type, color: 'gray' };
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    {
      title: '发送状态',
      dataIndex: 'sendStatus',
      width: 100,
      render: (status: string) => {
        const info = MSG_SEND_STATUS_MAP[status] || { text: status, color: 'gray' };
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    {
      title: '发送次数',
      dataIndex: 'sendNum',
      width: 100,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 180,
      render: (time: string | null) => formatDateTime(time),
    },
    {
      title: '操作',
      width: 120,
      fixed: 'right' as const,
      render: (_: unknown, record: Msg) => (
        <Space>
          <Popconfirm
            title="确认删除"
            content={`确定要删除这条消息吗？`}
            onOk={() => deleteMsg.mutate(record.id)}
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

  const handleSearch = () => {
    setParams({ pageNum: 1 });
  };

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>消息列表</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space wrap>
          <Input.Search
            placeholder="搜索标题/内容/接收者"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: 240 }}
            allowClear
          />
          <Select
            placeholder="消息类型"
            style={{ width: 140 }}
            allowClear
            value={params.type || undefined}
            onChange={(v) => setParams({ type: v || '', pageNum: 1 })}
          >
            <Select.Option value="1">短信</Select.Option>
            <Select.Option value="2">邮件</Select.Option>
            <Select.Option value="3">微信</Select.Option>
          </Select>
          <Select
            placeholder="发送状态"
            style={{ width: 140 }}
            allowClear
            value={params.sendStatus || undefined}
            onChange={(v) => setParams({ sendStatus: v || '', pageNum: 1 })}
          >
            <Select.Option value="0">未推送</Select.Option>
            <Select.Option value="1">成功</Select.Option>
            <Select.Option value="2">失败</Select.Option>
          </Select>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : msgs.length === 0 ? (
        <Empty
          description={params.keyword || params.type || params.sendStatus ? '没有找到匹配的结果' : '暂无数据'}
        >
          {(params.keyword || params.type || params.sendStatus) && (
            <Button onClick={() => setParams({ keyword: '', type: '', sendStatus: '', pageNum: 1 })}>
              重置筛选
            </Button>
          )}
        </Empty>
      ) : (
        <>
          <Table
            columns={columns}
            data={msgs}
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
    </Card>
  );
}

export default MsgList;
