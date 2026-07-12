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
} from '@arco-design/web-react';
import { IconPlus, IconDelete, IconEdit } from '@arco-design/web-react/icon';
import { Link } from 'react-router-dom';
import { useMsgTemplates, useDeleteMsgTemplate } from '../../hooks/useMsgTemplates';
import type { MsgTemplate } from '../../api/msg-template';
import { useSearchParams } from '../../hooks/useSearchParams';
import { formatDateTime } from '../../utils/formatDate';

interface MsgTemplateListParams {
  keyword: string;
  pageNum: number;
  pageSize: number;
}

const templateTypeMap: Record<string, { text: string; color: string }> = {
  '1': { text: '通知', color: 'blue' },
  '2': { text: '消息', color: 'green' },
};

const statusMap: Record<string, { text: string; color: string }> = {
  '0': { text: '正常', color: 'green' },
  '1': { text: '停用', color: 'red' },
};

export function MsgTemplateList() {
  const [params, setParams] = useSearchParams<MsgTemplateListParams>({
    keyword: '',
    pageNum: 1,
    pageSize: 20,
  });

  const { data, isLoading } = useMsgTemplates({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
  });

  const deleteMsgTemplate = useDeleteMsgTemplate();

  const templates = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '模板名称',
      dataIndex: 'templateName',
      width: 200,
    },
    {
      title: '模板编码',
      dataIndex: 'templateCode',
      width: 200,
    },
    {
      title: '模板类型',
      dataIndex: 'templateType',
      width: 120,
      render: (type: string) => {
        const info = templateTypeMap[type] || { text: type, color: 'gray' };
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    {
      title: '模板内容',
      dataIndex: 'templateContent',
      ellipsis: true,
      render: (content: string | null) => content || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => {
        const info = statusMap[status] || { text: status, color: 'gray' };
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 180,
      render: (time: string | null) => formatDateTime(time),
    },
    {
      title: '操作',
      width: 160,
      fixed: 'right' as const,
      render: (_: unknown, record: MsgTemplate) => (
        <Space>
          <Link to={`/msg-templates/edit/${record.id}`} style={{ textDecoration: 'none' }}>
            <Button type="text" icon={<IconEdit />}>
              编辑
            </Button>
          </Link>
          <Popconfirm
            title="确认删除"
            content={`确定要删除模板 "${record.templateName}" 吗？`}
            onOk={() => deleteMsgTemplate.mutate(record.id)}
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

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>消息模板</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space wrap>
          <Input.Search
            placeholder="搜索模板名称/编码"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: 240 }}
            allowClear
          />
          <Link to="/msg-templates/create" style={{ textDecoration: 'none' }}>
            <Button type="primary" icon={<IconPlus />}>
              新增模板
            </Button>
          </Link>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : templates.length === 0 ? (
        <Empty
          description={params.keyword ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && (
            <Link to="/msg-templates/create" style={{ textDecoration: 'none' }}>
              <Button type="primary">新增模板</Button>
            </Link>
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
            data={templates}
            rowKey="id"
            pagination={false}
            scroll={{ x: 1000 }}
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

export default MsgTemplateList;
