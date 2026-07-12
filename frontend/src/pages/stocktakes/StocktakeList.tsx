import React, { useState } from 'react';
import {
  Table,
  Button,
  Select,
  Space,
  Card,
  Pagination,
  Tag,
  Spin,
  Empty,
  Modal,
  Form,
  Input,
  DatePicker,
  Message,
  InputNumber,
  Tabs,
} from '@arco-design/web-react';
import {
  IconPlus,
  IconEye,
  IconScan,
  IconLock,
} from '@arco-design/web-react/icon';
import {
  useStocktakes,
  useCreateStocktake,
  useScanDevice,
  useCloseStocktake,
  useStocktakeById,
} from '../../hooks/useStocktakes';
import type { Stocktake, StocktakeStatus, StocktakeItemStatus } from '../../api/stocktake';
import { useSearchParams } from '../../hooks/useSearchParams';

const FormItem = Form.Item;
const TabPane = Tabs.TabPane;

export const STOCKTAKE_STATUS_MAP: Record<string, { text: string; color: string }> = {
  pending: { text: '待开始', color: 'orange' },
  in_progress: { text: '进行中', color: 'arcoblue' },
  completed: { text: '已完成', color: 'gray' },
  closed: { text: '已关闭', color: 'gray' },
};

export const STOCKTAKE_ITEM_STATUS_MAP: Record<string, { text: string; color: string }> = {
  normal: { text: '正常', color: 'green' },
  shortage: { text: '盘亏', color: 'orange' },
  surplus: { text: '盘盈', color: 'orange' },
  unscanned: { text: '未盘点', color: 'gray' },
};

interface StocktakeListParams {
  status: string;
  pageNum: number;
  pageSize: number;
}

export function StocktakeList() {
  const [params, setParams] = useSearchParams<StocktakeListParams>({
    status: '',
    pageNum: 1,
    pageSize: 20,
  });

  const [createVisible, setCreateVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [scanVisible, setScanVisible] = useState(false);
  const [currentStocktake, setCurrentStocktake] = useState<Stocktake | null>(null);
  const [createForm] = Form.useForm();
  const [scanForm] = Form.useForm();

  const { data, isLoading } = useStocktakes({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    status: params.status || undefined,
  });

  const { data: detailData } = useStocktakeById(currentStocktake?.id || null);

  const createStocktake = useCreateStocktake();
  const scanDevice = useScanDevice();
  const closeStocktake = useCloseStocktake();

  const stocktakes = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '盘点名称',
      dataIndex: 'name',
      width: 200,
    },
    {
      title: '部门',
      dataIndex: 'deptName',
      width: 140,
      render: (name: string | null) => name || '-',
    },
    {
      title: '负责人',
      dataIndex: 'managerName',
      width: 120,
      render: (name: string | null) => name || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: StocktakeStatus) => {
        const statusInfo = STOCKTAKE_STATUS_MAP[status];
        return statusInfo ? (
          <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
        ) : (
          status
        );
      },
    },
    {
      title: '开始日期',
      dataIndex: 'startDate',
      width: 140,
      render: (date: string | null) => date || '-',
    },
    {
      title: '结束日期',
      dataIndex: 'endDate',
      width: 140,
      render: (date: string | null) => date || '-',
    },
    {
      title: '操作',
      width: 200,
      render: (_: unknown, record: Stocktake) => (
        <Space>
          <Button
            type="text"
            icon={<IconEye />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {(record.status === 'pending' || record.status === 'in_progress') && (
            <>
              <Button
                type="text"
                icon={<IconScan />}
                onClick={() => handleScan(record)}
              >
                扫码
              </Button>
              <Button
                type="text"
                status="warning"
                icon={<IconLock />}
                onClick={() => handleClose(record)}
              >
                关闭
              </Button>
            </>
          )}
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

  const handleCreate = () => {
    createForm.resetFields();
    setCreateVisible(true);
  };

  const handleViewDetail = (stocktake: Stocktake) => {
    setCurrentStocktake(stocktake);
    setDetailVisible(true);
  };

  const handleScan = (stocktake: Stocktake) => {
    setCurrentStocktake(stocktake);
    scanForm.resetFields();
    setScanVisible(true);
  };

  const handleClose = async (stocktake: Stocktake) => {
    await closeStocktake.mutateAsync(stocktake.id);
    Message.success('盘点任务已关闭');
  };

  const handleCreateSubmit = async () => {
    try {
      const values = await createForm.validate();
      await createStocktake.mutateAsync(values);
      Message.success('创建成功');
      setCreateVisible(false);
    } catch (err) {
      // 验证失败
    }
  };

  const handleScanSubmit = async () => {
    if (!currentStocktake) return;
    try {
      const values = await scanForm.validate();
      await scanDevice.mutateAsync({ id: currentStocktake.id, deviceNo: values.deviceNo });
      Message.success('扫码成功');
      scanForm.resetFields();
    } catch (err) {
      // 验证失败
    }
  };

  const detailItems = detailData?.data?.items || [];

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ margin: 0 }}>盘点管理</h1>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space>
          <Select
            placeholder="状态筛选"
            value={params.status || undefined}
            onChange={(v) => setParams({ status: v || '', pageNum: 1 })}
            style={{ width: 140 }}
            allowClear
          >
            <Select.Option value="pending">待开始</Select.Option>
            <Select.Option value="in_progress">进行中</Select.Option>
            <Select.Option value="completed">已完成</Select.Option>
            <Select.Option value="closed">已关闭</Select.Option>
          </Select>
          <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
            新建盘点
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : stocktakes.length === 0 ? (
        <Empty
          description={params.status ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.status && (
            <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
              新建盘点
            </Button>
          )}
          {params.status && (
            <Button onClick={() => setParams({ status: '', pageNum: 1 })}>
              重置筛选
            </Button>
          )}
        </Empty>
      ) : (
        <>
          <Table
            columns={columns}
            data={stocktakes}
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
        title="新建盘点任务"
        visible={createVisible}
        onOk={handleCreateSubmit}
        onCancel={() => setCreateVisible(false)}
        confirmLoading={createStocktake.isPending}
        style={{ width: 560 }}
      >
        <Form form={createForm} layout="vertical">
          <FormItem
            label="盘点名称"
            field="name"
            rules={[
              { required: true, message: '请输入盘点名称' },
              { minLength: 2, maxLength: 255, message: '名称长度为 2-255 字符' },
            ]}
          >
            <Input placeholder="请输入盘点名称…" />
          </FormItem>
          <FormItem
            label="部门ID"
            field="deptId"
            rules={[{ required: true, message: '请输入部门ID' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入部门ID…" />
          </FormItem>
          <FormItem
            label="负责人ID"
            field="managerId"
            rules={[{ required: true, message: '请输入负责人ID' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入负责人ID…" />
          </FormItem>
          <FormItem
            label="开始日期"
            field="startDate"
            rules={[{ required: true, message: '请选择开始日期' }]}
          >
            <DatePicker style={{ width: '100%' }} placeholder="请选择开始日期…" />
          </FormItem>
          <FormItem label="结束日期" field="endDate">
            <DatePicker style={{ width: '100%' }} placeholder="请选择结束日期…" />
          </FormItem>
        </Form>
      </Modal>

      <Modal
        title="盘点详情"
        visible={detailVisible}
        onOk={() => setDetailVisible(false)}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        style={{ width: 800 }}
      >
        {currentStocktake && (
          <Tabs defaultActiveTab="info">
            <TabPane key="info" title="基本信息">
              <div style={{ padding: '16px 0' }}>
                <p><strong>盘点名称：</strong>{currentStocktake.name}</p>
                <p><strong>部门：</strong>{currentStocktake.deptName || '-'}</p>
                <p><strong>负责人：</strong>{currentStocktake.managerName || '-'}</p>
                <p>
                  <strong>状态：</strong>
                  <Tag color={STOCKTAKE_STATUS_MAP[currentStocktake.status]?.color || 'gray'}>
                    {STOCKTAKE_STATUS_MAP[currentStocktake.status]?.text || currentStocktake.status}
                  </Tag>
                </p>
                <p><strong>开始日期：</strong>{currentStocktake.startDate || '-'}</p>
                <p><strong>结束日期：</strong>{currentStocktake.endDate || '-'}</p>
              </div>
            </TabPane>
            <TabPane key="items" title={`盘点明细 (${detailItems.length})`}>
              <Table
                size="small"
                columns={[
                  { title: '设备编号', dataIndex: 'deviceNo', width: 140 },
                  { title: '设备名称', dataIndex: 'deviceName' },
                  {
                    title: '状态',
                    dataIndex: 'status',
                    width: 100,
                    render: (status: StocktakeItemStatus) => {
                      const info = STOCKTAKE_ITEM_STATUS_MAP[status];
                      return info ? <Tag color={info.color}>{info.text}</Tag> : status;
                    },
                  },
                  { title: '盘点时间', dataIndex: 'scannedAt', width: 180 },
                ]}
                data={detailItems}
                rowKey="id"
                pagination={false}
                scroll={{ y: 300 }}
              />
            </TabPane>
          </Tabs>
        )}
      </Modal>

      <Modal
        title="扫码盘点"
        visible={scanVisible}
        onOk={handleScanSubmit}
        onCancel={() => setScanVisible(false)}
        confirmLoading={scanDevice.isPending}
      >
        <Form form={scanForm} layout="vertical">
          <FormItem
            label="设备编号"
            field="deviceNo"
            rules={[
              { required: true, message: '请输入设备编号' },
              { minLength: 2, maxLength: 50, message: '设备编号长度为 2-50 字符' },
            ]}
          >
            <Input placeholder="请输入或扫描设备编号…" autoFocus />
          </FormItem>
        </Form>
      </Modal>
    </Card>
  );
}

export default StocktakeList;
