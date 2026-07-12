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
  Form,
  Switch,
  Tag,
  Message,
} from '@arco-design/web-react';
import {
  IconPlus,
  IconDelete,
  IconEdit,
} from '@arco-design/web-react/icon';
import {
  useJobs,
  useDeleteJob,
  useCreateJob,
  useUpdateJob,
  useRunJob,
  usePauseJob,
  useResumeJob,
} from '../../hooks/useJobs';
import type { Job, CreateJobRequest, UpdateJobRequest } from '../../api/job';
import { useSearchParams } from '../../hooks/useSearchParams';
import { formatDateTime } from '../../utils/formatDate';

const FormItem = Form.Item;

interface JobListParams {
  keyword: string;
  status: string;
  pageNum: number;
  pageSize: number;
}

export function JobList() {
  const [params, setParams] = useSearchParams<JobListParams>({
    keyword: '',
    status: '',
    pageNum: 1,
    pageSize: 20,
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [form] = Form.useForm<CreateJobRequest>();

  const { data, isLoading, refetch } = useJobs({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    jobName: params.keyword || undefined,
    status: params.status ? params.status === 'true' : undefined,
  });

  const deleteJob = useDeleteJob();
  const createJob = useCreateJob();
  const updateJob = useUpdateJob();
  const runJob = useRunJob();
  const pauseJob = usePauseJob();
  const resumeJob = useResumeJob();

  const jobs = data?.data.list || [];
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
      title: 'cron表达式',
      dataIndex: 'cronExpression',
      width: 200,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: boolean) => (
        <Tag color={status ? 'green' : 'gray'}>
          {status ? '运行中' : '暂停'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 180,
      render: (time: string | null) => formatDateTime(time),
    },
    {
      title: '操作',
      width: 280,
      fixed: 'right' as const,
      render: (_: unknown, record: Job) => (
        <Space>
          <Button
            type="text"
            size="small"
            
            onClick={() => handleRun(record.id)}
          >
            执行
          </Button>
          {record.status ? (
            <Button
              type="text"
              size="small"
              status="warning"
              
              onClick={() => handlePause(record.id)}
            >
              暂停
            </Button>
          ) : (
            <Button
              type="text"
              size="small"
              status="success"
              
              onClick={() => handleResume(record.id)}
            >
              恢复
            </Button>
          )}
          <Button
            type="text"
            size="small"
            icon={<IconEdit />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            content={`确定要删除任务 "${record.jobName}" 吗？`}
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

  const handleAdd = () => {
    setEditingJob(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (job: Job) => {
    setEditingJob(job);
    form.setFieldsValue({
      jobName: job.jobName,
      jobGroup: job.jobGroup,
      invokeTarget: job.invokeTarget,
      cronExpression: job.cronExpression,
      misfirePolicy: job.misfirePolicy,
      concurrent: job.concurrent,
      status: job.status,
      remark: job.remark,
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validate();
      if (editingJob) {
        await updateJob.mutateAsync({ id: editingJob.id, data: values as UpdateJobRequest });
        Message.success('更新成功');
      } else {
        await createJob.mutateAsync(values);
        Message.success('创建成功');
      }
      setModalVisible(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteJob.mutateAsync(id);
      Message.success('删除成功');
    } catch (e) {
      console.error(e);
    }
  };

  const handleRun = async (id: number) => {
    try {
      await runJob.mutateAsync(id);
      Message.success('执行成功');
    } catch (e) {
      console.error(e);
    }
  };

  const handlePause = async (id: number) => {
    try {
      await pauseJob.mutateAsync(id);
      Message.success('暂停成功');
    } catch (e) {
      console.error(e);
    }
  };

  const handleResume = async (id: number) => {
    try {
      await resumeJob.mutateAsync(id);
      Message.success('恢复成功');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>定时任务管理</h1>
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
            <Select.Option value="true">运行中</Select.Option>
            <Select.Option value="false">暂停</Select.Option>
          </Select>
          <Button  onClick={() => refetch()}>
            刷新
          </Button>
          <Button type="primary" icon={<IconPlus />} onClick={handleAdd}>
            新增任务
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : jobs.length === 0 ? (
        <Empty
          description={params.keyword || params.status ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && !params.status && (
            <Button type="primary" onClick={handleAdd}>新增任务</Button>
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
            data={jobs}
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

      <Modal
        title={editingJob ? '编辑任务' : '新增任务'}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={createJob.isPending || updateJob.isPending}
        style={{ width: 600 }}
      >
        <Form form={form} layout="vertical">
          <FormItem
            label="任务名称"
            field="jobName"
            rules={[{ required: true, message: '请输入任务名称' }]}
          >
            <Input placeholder="请输入任务名称…" />
          </FormItem>
          <FormItem
            label="任务组"
            field="jobGroup"
            initialValue="DEFAULT"
          >
            <Input placeholder="请输入任务组…" />
          </FormItem>
          <FormItem
            label="调用目标"
            field="invokeTarget"
            rules={[{ required: true, message: '请输入调用目标' }]}
          >
            <Input placeholder="请输入调用目标，如 task.run()…" />
          </FormItem>
          <FormItem
            label="cron表达式"
            field="cronExpression"
            rules={[{ required: true, message: '请输入cron表达式' }]}
          >
            <Input placeholder="请输入cron表达式，如 0 0 2 * * ?…" />
          </FormItem>
          <FormItem
            label="误触发策略"
            field="misfirePolicy"
            initialValue="3"
          >
            <Select style={{ width: '100%' }}>
              <Select.Option value="1">立即执行</Select.Option>
              <Select.Option value="2">执行一次</Select.Option>
              <Select.Option value="3">放弃执行</Select.Option>
            </Select>
          </FormItem>
          <FormItem label="是否并发" field="concurrent" initialValue={true}>
            <Switch />
          </FormItem>
          <FormItem label="状态" field="status" initialValue={false}>
            <Switch />
          </FormItem>
          <FormItem label="备注" field="remark">
            <Input.TextArea placeholder="请输入备注…" rows={3} />
          </FormItem>
        </Form>
      </Modal>
    </Card>
  );
}

export default JobList;
