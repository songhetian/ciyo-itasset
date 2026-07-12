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
import { IconArrowLeft, IconEdit, IconCheck, IconClose } from '@arco-design/web-react/icon';
import { useRepairById } from '../../hooks/useRepairs';
import type { RepairPriority, RepairStatus } from '../../api/repair';
import { REPAIR_STATUS_MAP, REPAIR_PRIORITY_MAP } from './RepairList';

const TabPane = Tabs.TabPane;

interface RepairDetailProps {
  id: string;
}

export function RepairDetail({ id }: RepairDetailProps) {
  const { data, isLoading } = useRepairById(id);
  const repair = data?.data;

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

  if (!repair) {
    return null;
  }

  const statusInfo = REPAIR_STATUS_MAP[repair.status] || {
    text: repair.status,
    color: 'gray',
  };

  const priorityInfo = REPAIR_PRIORITY_MAP[repair.priority] || {
    text: repair.priority,
    color: 'gray',
  };

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<IconArrowLeft />} onClick={handleBack}>
            返回
          </Button>
          <h2 style={{ margin: 0 }}>{repair.title}</h2>
          <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
          <Tag color={priorityInfo.color}>优先级：{priorityInfo.text}</Tag>
          <Space style={{ marginLeft: 'auto' }}>
            {repair.status === 'pending' && (
              <>
                <Button type="primary" icon={<IconCheck />}>
                  批准
                </Button>
                <Button status="danger" icon={<IconClose />}>
                  拒绝
                </Button>
              </>
            )}
            {(repair.status === 'approved' || repair.status === 'in_repair') && (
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
              title="维修信息"
              data={[
                {
                  label: '维修ID',
                  value: repair.id,
                },
                {
                  label: '状态',
                  value: <Tag color={statusInfo.color}>{statusInfo.text}</Tag>,
                },
                {
                  label: '优先级',
                  value: <Tag color={priorityInfo.color}>{priorityInfo.text}</Tag>,
                },
                {
                  label: '设备',
                  value: `${repair.deviceName} (${repair.deviceAssetNo})`,
                },
                {
                  label: '关联故障',
                  value: repair.faultTitle || '-',
                },
                {
                  label: '申请人',
                  value: repair.applicant,
                },
                {
                  label: '申请时间',
                  value: repair.appliedAt,
                },
                {
                  label: '审批人',
                  value: repair.approver || '-',
                },
                {
                  label: '审批时间',
                  value: repair.approvedAt || '-',
                },
                {
                  label: '维修人员',
                  value: repair.repairPerson || '-',
                },
                {
                  label: '预计费用',
                  value: repair.expectedCost ? `¥${repair.expectedCost}` : '-',
                },
                {
                  label: '实际费用',
                  value: repair.actualCost ? `¥${repair.actualCost}` : '-',
                },
                {
                  label: '预计完成日期',
                  value: repair.expectedCompleteDate || '-',
                },
                {
                  label: '实际完成日期',
                  value: repair.actualCompleteDate || '-',
                },
                {
                  label: '创建时间',
                  value: repair.createdAt,
                },
                {
                  label: '更新时间',
                  value: repair.updatedAt,
                },
              ]}
            />
          </TabPane>
          <TabPane key="description" title="问题描述">
            <div style={{ padding: '16px 0', whiteSpace: 'pre-wrap' }}>
              {repair.description}
            </div>
          </TabPane>
          {repair.approvalComment && (
            <TabPane key="approval" title="审批意见">
              <div style={{ padding: '16px 0', whiteSpace: 'pre-wrap' }}>
                {repair.approvalComment}
              </div>
            </TabPane>
          )}
          {repair.repairResult && (
            <TabPane key="result" title="维修结果">
              <div style={{ padding: '16px 0', whiteSpace: 'pre-wrap' }}>
                {repair.repairResult}
              </div>
            </TabPane>
          )}
        </Tabs>
      </Card>
    </div>
  );
}

export default RepairDetail;
