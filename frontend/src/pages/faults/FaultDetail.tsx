import React from 'react';
import {
  Card,
  Button,
  Space,
  Tag,
  Descriptions,
  Spin,
  Tabs,
} from '@arco-design/web-react';
import { IconArrowLeft, IconEdit } from '@arco-design/web-react/icon';
import { useFaultById } from '../../hooks/useFaults';
import type { FaultSeverity, FaultStatus } from '../../api/fault';
import { FAULT_STATUS_MAP, FAULT_SEVERITY_MAP } from './FaultList';

const TabPane = Tabs.TabPane;

interface FaultDetailProps {
  id: string;
}

export function FaultDetail({ id }: FaultDetailProps) {
  const { data, isLoading } = useFaultById(id);
  const fault = data?.data;

  const handleBack = () => {
    window.history.back();
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin tip="加载中…" />
      </div>
    );
  }

  if (!fault) {
    return null;
  }

  const statusInfo = FAULT_STATUS_MAP[fault.status] || {
    text: fault.status,
    color: 'gray',
  };

  const severityInfo = FAULT_SEVERITY_MAP[fault.severity] || {
    text: fault.severity,
    color: 'gray',
  };

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<IconArrowLeft />} onClick={handleBack}>
            返回
          </Button>
          <h2 style={{ margin: 0 }}>{fault.title}</h2>
          <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
          <Tag color={severityInfo.color}>严重程度：{severityInfo.text}</Tag>
          <Space style={{ marginLeft: 'auto' }}>
            {(fault.status === 'reported' || fault.status === 'processing') && (
              <Button type="primary" icon={<IconEdit />}>
                处理
              </Button>
            )}
          </Space>
        </Space>
      </Card>

      <Card>
        <Tabs defaultActiveTab="info">
          <TabPane key="info" title="基本信息">
            <Descriptions
              column={2}
              title="故障信息"
              data={[
                {
                  label: '故障ID',
                  value: fault.id,
                },
                {
                  label: '状态',
                  value: <Tag color={statusInfo.color}>{statusInfo.text}</Tag>,
                },
                {
                  label: '严重程度',
                  value: <Tag color={severityInfo.color}>{severityInfo.text}</Tag>,
                },
                {
                  label: '设备',
                  value: `${fault.deviceName} (${fault.deviceAssetNo})`,
                },
                {
                  label: '上报人',
                  value: fault.reporter,
                },
                {
                  label: '上报时间',
                  value: fault.reportedAt,
                },
                {
                  label: '处理人',
                  value: fault.handler || '-',
                },
                {
                  label: '处理时间',
                  value: fault.handledAt || '-',
                },
                {
                  label: '创建时间',
                  value: fault.createdAt,
                },
                {
                  label: '更新时间',
                  value: fault.updatedAt,
                },
              ]}
            />
          </TabPane>
          <TabPane key="description" title="故障描述">
            <div style={{ padding: '16px 0', whiteSpace: 'pre-wrap' }}>
              {fault.description}
            </div>
          </TabPane>
          {fault.resolution && (
            <TabPane key="resolution" title="处理方案">
              <div style={{ padding: '16px 0', whiteSpace: 'pre-wrap' }}>
                {fault.resolution}
              </div>
            </TabPane>
          )}
        </Tabs>
      </Card>
    </div>
  );
}

export default FaultDetail;
