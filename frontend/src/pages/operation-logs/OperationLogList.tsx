import React, { useState } from 'react';
import {
  Table,
  Button,
  Space,
  Card,
  Pagination,
  Tag,
  Spin,
  Empty,
  Select,
  DatePicker,
  Drawer,
  Descriptions,
} from '@arco-design/web-react';
import { IconDownload, IconEye } from '@arco-design/web-react/icon';
import { useOperationLogs, useOperationLog } from '../../hooks/useOperationLogs';
import type { OperationType } from '../../api/operation-log';
import { operationLogApi } from '../../api/operation-log';
import { useSearchParams } from '../../hooks/useSearchParams';
import { formatDateTime } from '../../utils/formatDate';

const { RangePicker } = DatePicker;

const OPERATION_TYPE_LABELS: Record<string, { text: string; color: string }> = {
  create: { text: '新增', color: 'green' },
  update: { text: '更新', color: 'arcoblue' },
  delete: { text: '删除', color: 'red' },
  allocate: { text: '分配', color: 'purple' },
  upgrade: { text: '升级', color: 'orange' },
  failure: { text: '故障', color: 'magenta' },
  repair: { text: '维修', color: 'cyan' },
  apply: { text: '申请', color: 'gold' },
  stocktake: { text: '盘点', color: 'blue' },
};

interface OperationLogListParams {
  operationType: string;
  entityType: string;
  startTime: string;
  endTime: string;
  pageNum: number;
  pageSize: number;
}

export function OperationLogList() {
  const [params, setParams] = useSearchParams<OperationLogListParams>({
    operationType: '',
    entityType: '',
    startTime: '',
    endTime: '',
    pageNum: 1,
    pageSize: 20,
  });
  const [detailId, setDetailId] = useState<number | null>(null);

  const { data, isLoading } = useOperationLogs({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    operationType: (params.operationType as OperationType) || undefined,
    entityType: params.entityType || undefined,
    startTime: params.startTime || undefined,
    endTime: params.endTime || undefined,
  });

  const { data: detailData, isLoading: detailLoading } = useOperationLog(detailId || 0);

  const logs = data?.data.list || [];
  const total = data?.data.total || 0;
  const detail = detailData?.data;

  const dateRange = [params.startTime, params.endTime].filter(Boolean);

  const handleDateRangeChange = (v: any) => {
    const range = v || [];
    setParams({
      startTime: range[0] || '',
      endTime: range[1] || '',
      pageNum: 1,
    });
  };

  const handleExport = () => {
    const exportParams = new URLSearchParams();
    if (params.operationType) exportParams.append('operationType', params.operationType);
    if (params.entityType) exportParams.append('entityType', params.entityType);
    if (params.startTime) exportParams.append('startTime', params.startTime);
    if (params.endTime) exportParams.append('endTime', params.endTime);
    const url = `${operationLogApi.exportUrl}?${exportParams.toString()}`;
    window.open(url, '_blank');
  };

  const columns = [
    {
      title: '操作人',
      dataIndex: 'operatorName',
      width: 120,
    },
    {
      title: '操作类型',
      dataIndex: 'operationType',
      width: 100,
      render: (type: string) => {
        const config = OPERATION_TYPE_LABELS[type] || { text: type, color: 'gray' };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '操作对象',
      width: 200,
      render: (_: unknown, record: any) => (
        <span>
          {record.entityType} #{record.entityId}
        </span>
      ),
    },
    {
      title: '操作时间',
      dataIndex: 'operationTime',
      width: 180,
      render: (time: string) => formatDateTime(time),
    },
    {
      title: 'IP地址',
      dataIndex: 'ipAddress',
      width: 140,
      render: (ip: string | null) => ip || '-',
    },
    {
      title: '操作',
      width: 100,
      fixed: 'right' as const,
      render: (_: unknown, record: any) => (
        <Button
          type="text"
          icon={<IconEye />}
          onClick={() => setDetailId(record.id)}
        >
          详情
        </Button>
      ),
    },
  ];

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>操作日志</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space wrap>
          <Select
            placeholder="操作类型"
            value={params.operationType || undefined}
            onChange={(v) => setParams({ operationType: v || '', pageNum: 1 })}
            style={{ width: 140 }}
            allowClear
          >
            {Object.entries(OPERATION_TYPE_LABELS).map(([key, val]) => (
              <Select.Option key={key} value={key}>
                {val.text}
              </Select.Option>
            ))}
          </Select>
          <Select
            placeholder="对象类型"
            value={params.entityType || undefined}
            onChange={(v) => setParams({ entityType: v || '', pageNum: 1 })}
            style={{ width: 140 }}
            allowClear
          >
            <Select.Option value="device">设备</Select.Option>
            <Select.Option value="accessory">配件</Select.Option>
            <Select.Option value="model">型号</Select.Option>
            <Select.Option value="brand">品牌</Select.Option>
            <Select.Option value="failure">故障</Select.Option>
            <Select.Option value="maintenance">维修</Select.Option>
            <Select.Option value="apply">申请</Select.Option>
            <Select.Option value="allocation">分配</Select.Option>
            <Select.Option value="stocktake">盘点</Select.Option>
            <Select.Option value="deviceUpgrade">设备升级</Select.Option>
          </Select>
          <RangePicker
            value={dateRange}
            onChange={handleDateRangeChange}
            style={{ width: 280 }}
          />
          <Button type="primary" icon={<IconDownload />} onClick={handleExport}>
            导出
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : logs.length === 0 ? (
        <Empty description="暂无数据" />
      ) : (
        <>
          <Table
            columns={columns}
            data={logs}
            rowKey="id"
            pagination={false}
            scroll={{ x: 900 }}
          />
          <div style={{ marginTop: 20, textAlign: 'right' }}>
            <Pagination
              total={total}
              current={params.pageNum}
              pageSize={params.pageSize}
              onChange={(page, size) => {
                setParams({
                  pageNum: page,
                  ...(size && size !== params.pageSize ? { pageSize: size } : {}),
                });
              }}
              showTotal
              showJumper
              sizeCanChange
            />
          </div>
        </>
      )}

      <Drawer
        width={700}
        title="操作日志详情"
        visible={!!detailId}
        onCancel={() => setDetailId(null)}
        footer={null}
      >
        {detailLoading ? (
          <Spin tip="加载中…" />
        ) : detail ? (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Descriptions
              column={1}
              data={[
                { label: '操作人', value: detail.operatorName },
                { label: '操作时间', value: formatDateTime(detail.operationTime) },
                { label: '操作类型', value: OPERATION_TYPE_LABELS[detail.operationType]?.text || detail.operationType },
                { label: '对象类型', value: detail.entityType },
                { label: '对象ID', value: detail.entityId ?? '-' },
                { label: 'IP地址', value: detail.ipAddress || '-' },
              ]}
            />

            <div>
              <h4>变更前数据</h4>
              <pre
                style={{
                  background: 'var(--color-fill-2)',
                  padding: 12,
                  borderRadius: 4,
                  fontSize: 12,
                  maxHeight: 300,
                  overflow: 'auto',
                }}
              >
                {detail.beforeData
                  ? JSON.stringify(JSON.parse(detail.beforeData), null, 2)
                  : '（无）'}
              </pre>
            </div>

            <div>
              <h4>变更后数据</h4>
              <pre
                style={{
                  background: 'var(--color-fill-2)',
                  padding: 12,
                  borderRadius: 4,
                  fontSize: 12,
                  maxHeight: 300,
                  overflow: 'auto',
                }}
              >
                {detail.afterData
                  ? JSON.stringify(JSON.parse(detail.afterData), null, 2)
                  : '（无）'}
              </pre>
            </div>
          </Space>
        ) : null}
      </Drawer>
    </Card>
  );
}

export default OperationLogList;
