import React from 'react';
import { Card, Descriptions, Tag, Spin, Button, Space } from '@arco-design/web-react';
import { IconLeft, IconCheck, IconClose } from '@arco-design/web-react/icon';
import { useParams, Link } from 'react-router-dom';
import { useApplicationById } from '../../hooks/useApplications';
import type { ApplyType } from '../../api/apply';
import { APPLY_STATUS_MAP } from './ApplyList';

const APPLY_TYPE_MAP: Record<ApplyType, string> = {
  device: '设备领用',
  accessory: '配件申领',
  repair: '维修申请',
};

interface ApplyDetailProps {
  id?: number;
}

export function ApplyDetail({ id }: ApplyDetailProps) {
  const params = useParams<{ id?: string }>();
  const applyId = id ? id : params.id ? Number(params.id) : null;
  const { data, isLoading } = useApplicationById(applyId);

  const application = data?.data;

  if (isLoading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      </Card>
    );
  }

  if (!application) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 40 }}>
          申请不存在
        </div>
      </Card>
    );
  }

  const statusConfig = APPLY_STATUS_MAP[application.status];

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <Link to="/applications" style={{ textDecoration: 'none' }}>
            <Button icon={<IconLeft />}>
              返回
            </Button>
          </Link>
          <h2 style={{ margin: 0 }}>{application.applyNo}</h2>
          <Tag color={statusConfig?.color || 'gray'}>
            {statusConfig?.text || application.status}
          </Tag>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space>
          {application.status === 'pending' && (
            <>
              <Button type="primary" status="success" icon={<IconCheck />}>
                通过
              </Button>
              <Button status="danger" icon={<IconClose />}>
                拒绝
              </Button>
            </>
          )}
        </Space>
      </div>

      <Descriptions column={2} bordered>
        <Descriptions.Item label="申请单号">{application.applyNo}</Descriptions.Item>
        <Descriptions.Item label="申请类型">
          {APPLY_TYPE_MAP[application.applyType] || application.applyType}
        </Descriptions.Item>
        <Descriptions.Item label="资产ID">{application.assetId || '-'}</Descriptions.Item>
        <Descriptions.Item label="资产类型">{application.assetType || '-'}</Descriptions.Item>
        <Descriptions.Item label="申请数量">{application.quantity}</Descriptions.Item>
        <Descriptions.Item label="申请人ID">{application.applicantId}</Descriptions.Item>
        <Descriptions.Item label="申请部门ID">{application.applicantDeptId || '-'}</Descriptions.Item>
        <Descriptions.Item label="审批人ID">{application.approverId || '-'}</Descriptions.Item>
        <Descriptions.Item label="申请时间">{application.createdAt}</Descriptions.Item>
        <Descriptions.Item label="审批时间">{application.approvalTime || '-'}</Descriptions.Item>
        <Descriptions.Item label="申请说明" span={2}>
          {application.description || '-'}
        </Descriptions.Item>
        <Descriptions.Item label="审批意见" span={2}>
          {application.approvalNote || '-'}
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
}

export default ApplyDetail;
