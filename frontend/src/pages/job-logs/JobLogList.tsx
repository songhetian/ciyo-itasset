import { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Space,
  Card,
  Pagination,
  Popconfirm,
  Spin,
  Empty,
  Modal,
  Descriptions,
  Tag,
  Message,
} from '@arco-design/web-react';
import {
  IconDelete,
  IconEye,
  IconRefresh,
  IconDelete,
} from '@arco-design/web-react/icon';
import {
  useJobLogs,
  useDeleteJobLog,
  useClearJobLogs,
  useJobLogById,
} from '../../hooks/useJobLogs';
import type { JobLog } from '../../api/job-log';
import { useSearchParams } from '../../hooks/useSearchParams';
import { formatDateTime } from '../../utils/formatDate';

interface JobLogListParams {
  keyword: string;
  status: string;
  pageNum: number;
  pageSize: number;
}

export function JobLogList() {
  const [params, setParams] = useSearchParams<JobLogListParams>({
    keyword: '',
    status: '',
    pageNum: 1,
    pageSize: 20,
  });
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);

  const { data, isLoading, refetch } = useJobLogs({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    jobName: params.keyword || undefined,
    status: params.status || undefined,
  });

  const { data: detailData } = useJobLogById(detailId);
  const deleteJobLog = useDeleteJobLog();
  const clearJobLogs = useClearJobLogs();

  const jobLogs = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '任务名称',
      dataIndex: 'jobName',
      width: 160,
    },
    {
      title: '任务组',
      dataIndex: 'jobGroup',
      width: 120,
    },
    {
      title: '执行状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={status === '0' ? 'green' : 'red'}>
          {status === '0' ? '成功' : '失败'}
        </Tag>
      ),
    },
    {
      title: '执行时间',
      dataIndex: 'createTime',
      width: 180,
      render: (time: string | null) => formatDateTime(time),
    },
    {
      title: '任务消息',
      dataIndex: 'jobMessage',
      ellipsis: true,
      render: (msg: string) => msg || '-',
    },
    {
      title: '操作',
      width: 140,
      fixed: 'right' as const,
      render: (_: unknown, record: JobLog) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<IconEye />}
            onClick={() => handleDetail(record.id)}
          >
            详情
          </Button>
          <Popconfirm
            title="确认删除"
            content="确定要删除这条日志吗？"
            onOk={() => handleDelete(record.id)}
          >
            <Button type="text" size="small" status="danger" icon={<IconDelete />}>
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

  const handleDetail = (id: number) => {
    setDetailId(id);
    setDetailVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteJobLog.mutateAsync(id);
      Message.success('删除成功');
    } catch (e) {
      console.error(e);
    }
  };

  const handleClear = async () => {
    try {
      await clearJobLogs.mutateAsync();
      Message.success('清空成功');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>任务日志</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space wrap>
          <Input.Search
            placeholder="搜索任务名称"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: 240 }}
            allowClear
          />
          <Select
            placeholder="状态筛选"
            value={params.status || undefined}
            onChange={(v) => setParams({ status: v || '', pageNum: 1 })}
            style={{ width: 140 }}
            allowClear
          >
            <Select.Option value="0">成功</Select.Option>
            <Select.Option value="1">失败</Select.Option>
          </Select>
          <Button icon={<IconRefresh />} onClick={() => refetch()}>
            刷新
          </Button>
          <Popconfirm
            title="确认清空"
            content="确定要清空所有任务日志吗？此操作不可恢复。"
            onOk={handleClear}
          >
            <Button status="danger" icon={<IconDelete />}>
              清空日志
            </Button>
          </Popconfirm>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : jobLogs.length === 0 ? (
        <Empty
          description={params.keyword || params.status ? '没有找到匹配的结果' : '暂无数据'}
        >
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
            data={jobLogs}
            rowKey="id"
            pagination={false}
            scroll={{ x: 900 }}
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
        title="日志详情"
        visible={detailVisible}
        onOk={() => setDetailVisible(false)}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        style={{ width: 700 }}
      >
        {detailData?.data && (
          <Descriptions
            column={1}
            data={[
              { label: '任务名称', value: detailData.data.jobName },
              { label: '任务组', value: detailData.data.jobGroup },
              { label: '调用目标', value: detailData.data.invokeTarget },
              {
                label: '执行状态',
                value: (
                  <Tag color={detailData.data.status === '0' ? 'green' : 'red'}>
                    {detailData.data.status === '0' ? '成功' : '失败'}
                  </Tag>
                ),
              },
              {
                label: '执行时间',
                value: formatDateTime(detailData.data.createTime),
              },
              { label: '任务消息', value: detailData.data.jobMessage || '-' },
              {
                label: '异常信息',
                value: detailData.data.exceptionInfo || '-',
              },
            ]}
          />
        )}
      </Modal>
    </Card>
  );
}

export default JobLogList;
