import React, { useEffect, useState } from 'react';
import {
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Card,
  Space,
  InputNumber,
  Spin,
} from '@arco-design/web-react';
import { IconSave, IconArrowLeft } from '@arco-design/web-react/icon';
import { Link, useHistory } from 'react-router-dom';
import { useRepairById, useCreateRepair, useUpdateRepair } from '../../hooks/useRepairs';
import type { CreateRepairRequest, RepairPriority } from '../../api/repair';

interface RepairFormProps {
  mode: 'create' | 'edit';
  id?: string;
}

const priorityOptions: { label: string; value: RepairPriority }[] = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '紧急', value: 'urgent' },
];

export function RepairForm({ mode, id }: RepairFormProps) {
  const history = useHistory();
  const [form] = Form.useForm();
  const [isDirty, setIsDirty] = useState(false);

  const { data: repairData, isLoading: isLoadingRepair } = useRepairById(id || '');
  const createRepair = useCreateRepair();
  const updateRepair = useUpdateRepair();

  const isEdit = mode === 'edit';
  const title = isEdit ? '编辑维修申请' : '新增维修申请';
  const isSubmitting = createRepair.isPending || updateRepair.isPending;

  useEffect(() => {
    if (isEdit && repairData?.data) {
      const repair = repairData.data;
      form.setFieldsValue({
        title: repair.title,
        deviceId: repair.deviceId,
        faultId: repair.faultId,
        priority: repair.priority,
        expectedCost: repair.expectedCost,
        expectedCompleteDate: repair.expectedCompleteDate,
        description: repair.description,
      });
    }
  }, [isEdit, repairData, form]);

  const handleFormChange = () => {
    setIsDirty(true);
  };

  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  const handleSubmit = async () => {
    try {
      const values = await form.validate();
      const data: CreateRepairRequest = {
        title: values.title,
        deviceId: values.deviceId,
        faultId: values.faultId,
        priority: values.priority,
        expectedCost: values.expectedCost,
        expectedCompleteDate: values.expectedCompleteDate,
        description: values.description,
      };

      if (isEdit && id) {
        updateRepair.mutate({ id, data });
      } else {
        createRepair.mutate(data);
      }

      setIsDirty(false);
      history.push('/repairs');
    } catch (error) {
      // Form validation failed
    }
  };

  const handleCancel = () => {
    history.push('/repairs');
  };

  if (isEdit && isLoadingRepair) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <Link to="/repairs" style={{ textDecoration: 'none' }}>
            <Button icon={<IconArrowLeft />}>
              返回
            </Button>
          </Link>
          <h1 style={{ margin: 0 }}>{title}</h1>
        </Space>
      </div>

      <Form
        form={form}
        layout="vertical"
        autoComplete="off"
        style={{ maxWidth: 800 }}
        onChange={handleFormChange}
      >
        <Form.Item
          label="维修标题"
          field="title"
          rules={[{ required: true, message: '请输入维修标题' }]}
        >
          <Input placeholder="请简要描述维修需求…" />
        </Form.Item>

        <Space size={16} style={{ display: 'flex' }}>
          <Form.Item
            label="设备ID"
            field="deviceId"
            rules={[{ required: true, message: '请输入设备ID' }]}
            style={{ flex: 1 }}
          >
            <Input placeholder="请输入设备ID…" disabled={isEdit} />
          </Form.Item>

          <Form.Item
            label="故障ID"
            field="faultId"
            rules={[{ required: true, message: '请输入故障ID' }]}
            style={{ flex: 1 }}
          >
            <Input placeholder="请输入关联故障ID…" disabled={isEdit} />
          </Form.Item>
        </Space>

        <Space size={16} style={{ display: 'flex' }}>
          <Form.Item
            label="优先级"
            field="priority"
            rules={[{ required: true, message: '请选择优先级' }]}
            style={{ flex: 1 }}
          >
            <Select placeholder="请选择优先级…" options={priorityOptions} />
          </Form.Item>

          <Form.Item
            label="预计费用（元）"
            field="expectedCost"
            rules={[{ required: true, message: '请输入预计费用' }]}
            style={{ flex: 1 }}
          >
            <InputNumber placeholder="请输入预计费用…" min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Space>

        <Form.Item
          label="期望完成日期"
          field="expectedCompleteDate"
          rules={[{ required: true, message: '请选择期望完成日期' }]}
        >
          <DatePicker placeholder="请选择期望完成日期…" style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          label="问题描述"
          field="description"
          rules={[{ required: true, message: '请输入问题描述' }]}
        >
          <Input.TextArea placeholder="请详细描述设备故障情况和维修需求…" rows={6} />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" icon={<IconSave />} onClick={handleSubmit}>
              提交
            </Button>
            <Link to="/repairs" style={{ textDecoration: 'none' }}>
              <Button>取消</Button>
            </Link>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}

export default RepairForm;
